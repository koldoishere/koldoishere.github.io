import argparse, json, sys
from pathlib import Path
MAX_BYTES = 2 * 1024 * 1024

def read_input(path):
    p=Path(path)
    if not p.is_file() or p.is_symlink():
        raise ValueError("input must be a regular file, not a symlink")
    with p.open("rb") as f:
        data=f.read(MAX_BYTES+1)
    if len(data)>MAX_BYTES:
        raise ValueError("input exceeds 2 MiB")
    return data

def load_json(path):
    def uniq(pairs):
        result={}
        for key,value in pairs:
            if key in result: raise ValueError("duplicate JSON key")
            result[key]=value
        return result
    def reject(value):
        raise ValueError("nonfinite JSON number")
    return json.loads(read_input(path).decode("utf-8"), object_pairs_hook=uniq, parse_constant=reject)

def require(condition, message):
    if not condition: raise ValueError(message)

def main(argv=None):
    parser=argparse.ArgumentParser(description=DESCRIPTION)
    parser.add_argument("input", help="explicit input file")
    configure(parser)
    args=parser.parse_args(argv)
    try:
        output=run(args)
    except (ValueError, OSError, UnicodeError, RecursionError) as err:
        output={"ok":False, "error":str(err)}
    print(json.dumps(output, sort_keys=True, ensure_ascii=True, allow_nan=False))
    return 0 if output.get("ok") else 1


DESCRIPTION="Validate evidence claims"
def configure(parser): pass
def run(args):
    doc=load_json(args.input)
    require(isinstance(doc,dict) and isinstance(doc.get("claims"),list), "claims must be an array")
    claims=doc["claims"]
    require(0<len(claims)<=10000,"claims must contain 1–10000 entries")
    seen=set()
    counts={s:0 for s in ("verified","unverified","blocked")}
    for i,c in enumerate(claims):
        require(isinstance(c,dict),f"claim {i} must be an object")
        for k in ("id","statement"):
            require(isinstance(c.get(k),str) and bool(c[k].strip()),f"claim {i}: invalid {k}")
        require(c["id"] not in seen,f"claim {i}: duplicate id")
        seen.add(c["id"])
        status=c.get("status")
        require(isinstance(status,str) and status in counts,f"claim {i}: invalid status")
        counts[status]+=1
        sources=c.get("sources")
        require(isinstance(sources,list),f"claim {i}: sources must be an array")
        require(status!="verified" or bool(sources),f"claim {i}: verified claim has no sources")
        for j,s in enumerate(sources):
            require(isinstance(s,dict),f"claim {i} source {j}: must be an object")
            for k in ("reference","observation"):
                require(isinstance(s.get(k),str) and bool(s[k].strip()),f"claim {i} source {j}: invalid {k}")
    return {"ok":True,"claims":len(claims),"status_counts":counts,"scope":"structural validation only"}

if __name__=="__main__":
    raise SystemExit(main())
