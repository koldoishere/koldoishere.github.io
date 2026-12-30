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
import unicodedata
CATEGORIES=("added","changed","fixed","deprecated","removed","security")
def build(path):
    entries=read_json(path)
    if not isinstance(entries,list) or not entries or len(entries)>1000: raise ValueError("entries")
    records={}; conflicts=[]
    for item in entries:
        if not isinstance(item,dict) or not {"category","text"}<=set(item) or set(item)-{"category","text","issues"}: raise ValueError("entry")
        cat=item["category"]; raw=item["text"]; refs=item.get("issues",[])
        if cat not in CATEGORIES or not isinstance(raw,str) or any(not c.isprintable() for c in raw): raise ValueError("text/category")
        text=" ".join(unicodedata.normalize("NFC",raw).split())
        if not 1<=len(text)<=500: raise ValueError("text length")
        if not isinstance(refs,list) or len(refs)>20 or any(not isinstance(x,str) or not re.fullmatch(r"#[1-9][0-9]{0,8}",x) for x in refs): raise ValueError("issue ref")
        key=text.casefold()
        if key not in records: records[key]={"category":cat,"text":text,"issues":set(refs)}
        elif records[key]["category"]!=cat:
            conflicts.append({"kind":"category_conflict","categories":sorted([cat,records[key]["category"]])})
        else:
            records[key]["issues"].update(refs)
            records[key]["text"]=min(records[key]["text"],text)
    groups={}
    for cat in CATEGORIES:
        group=[{"text":r["text"],"issues":sorted(r["issues"],key=lambda x:int(x[1:]))} for k,r in sorted(records.items()) if r["category"]==cat]
        if group: groups[cat]=group
    return {"status":"fail" if conflicts else "pass","groups":groups if not conflicts else {},"issues":conflicts}
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("entries");a=p.parse_args();sys.exit(run(lambda:build(a.entries)))
