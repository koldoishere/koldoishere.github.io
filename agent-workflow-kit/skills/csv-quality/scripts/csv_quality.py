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
import csv
import io
def check(path, required, key):
    rows=csv.reader(io.StringIO(read_text(path),newline=""),strict=True)
    try: header=next(rows)
    except (StopIteration,csv.Error): raise ValueError("header")
    header=[h.strip() for h in header]
    if not header or len(header)>100 or not all(header) or len(set(header))!=len(header): raise ValueError("header")
    if not required or not key or not set(required+key)<=set(header): raise ValueError("unknown columns")
    indices=[header.index(x) for x in sorted(set(required+key))]
    keys=[header.index(k) for k in key]
    seen={}; issues=[]; count=0
    try:
        for number,row in enumerate(rows,start=2):
            count+=1
            if count>10000 or len(issues)>10000: raise ValueError("row or issue limit")
            if len(row)!=len(header):
                issues.append({"row":number,"kind":"shape"});continue
            for idx in indices:
                if not row[idx].strip(): issues.append({"row":number,"column":idx+1,"kind":"missing"})
            values=tuple(row[i].strip() for i in keys)
            if all(values):
                if values in seen: issues.append({"row":number,"first_row":seen[values],"kind":"duplicate_key"})
                else: seen[values]=number
    except csv.Error: raise ValueError("malformed CSV")
    if len(issues)>10000: raise ValueError("issue limit")
    if not count: issues.append({"kind":"empty_data"})
    return {"status":"fail" if issues else "pass","rows":count,"columns":len(header),"issues":issues}
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("path");p.add_argument("--required",required=True);p.add_argument("--key",required=True);a=p.parse_args()
    sys.exit(run(lambda:check(a.path,a.required.split(","),a.key.split(","))))
