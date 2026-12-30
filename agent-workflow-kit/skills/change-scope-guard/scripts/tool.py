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


import re
DESCRIPTION="Check provided changed-file paths against explicit scope"
def configure(parser): pass
def clean(p):
    require(isinstance(p,str) and 0<len(p)<=4096,"path must contain 1–4096 characters")
    require(not any(c in p for c in ("\\",":","*","?","[","]")) and not any(ord(c)<32 for c in p),"invalid path character")
    require(all(part not in ("",".","..") for part in p.split("/")),"invalid relative path")
    return p
def match(path,prefixes):
    while path:
        if path in prefixes: return True
        path=path.rpartition("/")[0]
    return False
def run(args):
    doc=load_json(args.input)
    require(isinstance(doc,dict),"expected object")
    paths={}
    for key in ("changed","include","exclude"):
        seq=doc.get(key)
        require(isinstance(seq,list),f"{key} must be array")
        require(len(seq)<=10000,f"{key} exceeds path count limit")
        paths[key]=set(clean(p) for p in seq)
    require(bool(paths["include"]),"include must not be empty")
    denied=[]
    for p in sorted(paths["changed"]):
        reason="excluded" if match(p,paths["exclude"]) else "outside_include" if not match(p,paths["include"]) else None
        if reason: denied.append({"path":p,"reason":reason})
    return {"ok":not denied,"checked":len(paths["changed"]),"denied":denied}

if __name__=="__main__":
    raise SystemExit(main())
