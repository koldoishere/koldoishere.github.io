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


DESCRIPTION="Check JSON fixture contract"
def configure(parser): pass
def run(args):
    doc=load_json(args.input)
    require(isinstance(doc,dict),"expected top-level object")
    schema,rows=doc.get("schema"),doc.get("records")
    require(isinstance(schema,dict) and bool(schema),"schema must be a nonempty object")
    require(isinstance(rows,list) and bool(rows),"records must be a nonempty array")
    require(len(schema)<=256 and len(rows)<=10000 and len(schema)*len(rows)<=100000,"fixture validation work budget exceeded")
    extra=doc.get("allow_extra",False)
    require(type(extra) is bool,"allow_extra must be boolean")
    import math
    kinds={"string":lambda v:isinstance(v,str),"integer":lambda v:type(v) is int,
           "number":lambda v:type(v) is int or (type(v) is float and math.isfinite(v)),
           "boolean":lambda v:type(v) is bool,"object":lambda v:isinstance(v,dict),
           "array":lambda v:isinstance(v,list),"null":lambda v:v is None}
    for field,spec in schema.items():
        require(bool(field.strip()) and isinstance(spec,dict),"invalid field definition")
        require(set(spec)=={"type","required"},f"invalid definition for {field}")
        typ=spec["type"]
        require(isinstance(typ,str) and typ in kinds and type(spec["required"]) is bool,f"invalid type or required for {field}")
    issues=[]
    for idx,row in enumerate(rows):
        require(len(issues)<=10000,"fixture issue budget exceeded")
        if not isinstance(row,dict):
            issues.append({"record":idx,"issue":"not_object"}); continue
        for field,spec in sorted(schema.items()):
            if field not in row:
                if spec["required"]: issues.append({"record":idx,"field":field,"issue":"missing"})
            elif not kinds[spec["type"]](row[field]):
                issues.append({"record":idx,"field":field,"issue":"wrong_type"})
        if not extra:
            require(len(row)<=10000,"record field budget exceeded")
            for field in sorted(set(row)-set(schema)):
                issues.append({"record":idx,"field":field,"issue":"unexpected"})
    require(len(issues)<=10000,"fixture issue budget exceeded")
    return {"ok":not issues,"records":len(rows),"issues":issues}

if __name__=="__main__":
    raise SystemExit(main())
