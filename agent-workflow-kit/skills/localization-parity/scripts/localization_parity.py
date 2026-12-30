import argparse
import json
import sys
from pathlib import Path

MAX_BYTES = 1_000_000

def read_text(path):
    path = Path(path)
    if not path.is_file() or path.is_symlink(): raise ValueError("input must be regular file, not a symlink")
    with path.open("rb") as file:
        data = file.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES: raise ValueError("input exceeds byte limit")
    return data.decode("utf-8")

def pairs(items):
    result = {}
    for key, value in items:
        if key in result: raise ValueError("duplicate JSON key")
        result[key] = value
    return result

def read_json(path):
    return json.loads(read_text(path), object_pairs_hook=pairs, parse_constant=lambda _: (_ for _ in ()).throw(ValueError("nonfinite JSON number")))

def run(check):
    try:
        result = check()
        print(json.dumps(result, sort_keys=True, ensure_ascii=True, allow_nan=False))
        return 0 if result["status"] == "pass" else 1
    except (OSError, ValueError, RuntimeError, TypeError, OverflowError):
        print(json.dumps({"status": "invalid", "error": "invalid or unsupported input"}))
        return 2
import re
from collections import Counter
from string import Formatter
def flatten(obj, prefix=(), result=None):
    if result is None: result={}
    if len(prefix)>20 or not isinstance(obj,dict) or not obj: raise ValueError("object structure")
    for k,v in obj.items():
        if not k or len(k)>256: raise ValueError("key")
        path=prefix+(k,)
        if isinstance(v,dict): flatten(v,path,result)
        elif isinstance(v,str):
            names=[]
            for _,field,spec,conversion in Formatter().parse(v):
                if field is not None:
                    if not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*",field) or spec or conversion: raise ValueError("unsupported placeholder")
                    names.append(field)
            result[path]=Counter(names)
            if len(result)>10000: raise ValueError("leaf limit")
        else: raise ValueError("nonstring leaf")
    return result
def compare(left,right):
    a=flatten(read_json(left));b=flatten(read_json(right))
    issues=[{"key":list(k),"kind":"missing"} for k in sorted(a.keys()-b.keys())]
    issues += [{"key":list(k),"kind":"extra"} for k in sorted(b.keys()-a.keys())]
    issues += [{"key":list(k),"kind":"placeholder_mismatch"} for k in sorted(a.keys()&b.keys()) if a[k]!=b[k]]
    return {"status":"fail" if issues else "pass","base_keys":len(a),"candidate_keys":len(b),"issues":issues}
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("base");p.add_argument("candidate");a=p.parse_args();sys.exit(run(lambda:compare(a.base,a.candidate)))
