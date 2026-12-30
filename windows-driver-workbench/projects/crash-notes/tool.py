"""Count manually sanitized crash summary fields; no dump inspection or diagnosis."""
import argparse,json,re
from pathlib import Path
import stat
from collections import Counter
FIELDS={'BUGCHECK_CODE','MODULE_NAME','SYMBOL_STATUS','SUMMARY_STATUS'}
def read_bounded(path, limit, encoding="utf-8-sig"):
    info = path.lstat()
    if not stat.S_ISREG(info.st_mode) or getattr(info, "st_file_attributes", 0) & getattr(stat, "FILE_ATTRIBUTE_REPARSE_POINT", 0):
        raise ValueError("expected a regular, non-symlink file")
    if info.st_size > limit:
        raise ValueError(f"input exceeds {limit} bytes")
    with path.open("rb") as f:
        raw = f.read(limit + 1)
    if len(raw) > limit:
        raise ValueError(f"input exceeds {limit} bytes")
    return raw.decode(encoding)

def count(text):
    counts={k:Counter() for k in sorted(FIELDS)}
    issues=[]
    records=0
    active=False
    seen=set()
    for n,raw in enumerate(text.splitlines(),1):
        line=raw.strip()
        if not line:continue
        if line=='[SUMMARY]':
            records+=1
            active=True
            seen=set()
            continue
        if not active or ':' not in line:
            issues.append({'line':n,'note':'outside summary or malformed entry'})
            continue
        key,value=map(str.strip,line.split(':',1))
        if key not in FIELDS:
            issues.append({'line':n,'note':'unsupported field omitted'})
            continue
        if key in seen:
            issues.append({'line':n,'note':'duplicate field omitted'})
            continue
        if key=='BUGCHECK_CODE':
            if not re.fullmatch(r'(?:0[xX])?[0-9a-fA-F]{1,8}',value):
                issues.append({'line':n,'note':'invalid bugcheck identifier omitted'})
                continue
            value=f'0x{int(value,16):X}'
        elif key=='MODULE_NAME':
            if not re.fullmatch(r'[A-Za-z][A-Za-z0-9_-]{0,47}(?:\.(?:sys|dll|exe))?',value,re.I):
                issues.append({'line':n,'note':'unsupported label omitted'})
                continue
            value=value.lower()
        elif value not in ({'unknown','available','unavailable'} if key=='SYMBOL_STATUS' else {'unknown','complete','incomplete'}):
            issues.append({'line':n,'note':'unsupported status omitted'})
            continue
        seen.add(key)
        counts[key][value]+=1
    return {'summaries':records,'counts':{k:dict(v) for k,v in counts.items()},'missing_or_omitted':{k:records-sum(v.values()) for k,v in counts.items()},'review_notes':issues,'interpretation':'labels are observations, not attribution or diagnosis'}
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('input',type=Path)
    a=p.parse_args()
    try:
        print(json.dumps(count(read_bounded(a.input,1024*1024)),indent=2))
    except (ValueError,OSError) as exc:p.error(str(exc))
if __name__=='__main__':
    main()
