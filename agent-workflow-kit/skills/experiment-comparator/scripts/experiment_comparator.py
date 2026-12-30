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

def run(check):
    try:
        result = check()
        print(json.dumps(result, sort_keys=True, ensure_ascii=True, allow_nan=False))
        return 0 if result["status"] == "pass" else 1
    except (OSError, ValueError, RuntimeError, TypeError, OverflowError, ArithmeticError):
        print(json.dumps({"status": "invalid", "error": "invalid or unsupported input"}))
        return 2
from decimal import Decimal, localcontext

def read_json(path):
    return json.loads(read_text(path), object_pairs_hook=pairs, parse_float=Decimal, parse_constant=lambda _: (_ for _ in ()).throw(ValueError("nonfinite JSON number")))

def number(x):
    if type(x) not in {int,Decimal}: raise ValueError("number")
    decimal=Decimal(x)
    if not decimal.is_finite() or len(decimal.as_tuple().digits)>100 or abs(decimal.adjusted())>300: raise ValueError("number outside supported precision/range")
    return decimal

def display(x):
    if x==x.to_integral_value(): return int(x)
    return float(x)
def validate(obj, threshold=False):
    if not isinstance(obj,dict) or not obj or len(obj)>1000: raise ValueError("metrics")
    for name,record in obj.items():
        if not name or len(name)>100 or not isinstance(record,dict): raise ValueError("metric")
        if threshold:
            if set(record)!={"direction","tolerance"} or record["direction"] not in ("higher","lower") or number(record["tolerance"])<0: raise ValueError("threshold")
        else:
            if set(record)!={"value","unit"} or not isinstance(record["unit"],str) or not record["unit"].strip() or record["unit"]!=record["unit"].strip() or len(record["unit"])>30: raise ValueError("unit")
            number(record["value"])
    return obj
def compare(base,candidate,thresholds):
    a=validate(read_json(base));b=validate(read_json(candidate));t=validate(read_json(thresholds),True)
    results=[]
    for name in sorted(a.keys()|b.keys()|t.keys()):
        if name not in a or name not in b or name not in t: results.append({"metric":name,"status":"unknown","reason":"missing_input"});continue
        x,y,limit=a[name],b[name],t[name]
        if x["unit"]!=y["unit"]: results.append({"metric":name,"status":"unknown","reason":"unit_mismatch"});continue
        with localcontext() as ctx:
            ctx.prec=1000
            delta=number(y["value"])-number(x["value"])
            tolerance=number(limit["tolerance"])
            regression=-delta if limit["direction"]=="higher" else delta
            results.append({"metric":name,"status":"pass" if regression<=tolerance else "fail","delta":display(delta),"delta_exact":str(delta),"unit":x["unit"],"tolerance":display(tolerance),"tolerance_exact":str(tolerance)})
    return {"status":"pass" if all(x["status"]=="pass" for x in results) else "fail","metrics":results}
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("base");p.add_argument("candidate");p.add_argument("thresholds");a=p.parse_args();sys.exit(run(lambda:compare(a.base,a.candidate,a.thresholds)))
