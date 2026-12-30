"""Summarize sanitized, manually supplied SetupAPI-style text; no raw message echo."""
import argparse, json, re
from pathlib import Path
import stat
from datetime import datetime
STAMP = r'(\d{4}/\d{2}/\d{2} \d{2}:\d{2}:\d{2}(?:\.\d{1,3})?)'
START = re.compile(r'^>>>\s+Section start\s+'+STAMP+r'\s*$',re.I)
END = re.compile(r'^<<<\s+Section end\s+'+STAMP+r'\s*$',re.I)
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

def stamp(value):
    for fmt in ('%Y/%m/%d %H:%M:%S.%f','%Y/%m/%d %H:%M:%S'):
        try:return datetime.strptime(value,fmt)
        except ValueError:pass
    return None
def timeline(text):
    groups=[]
    issues=[]
    current=None
    counts={'warnings':0,'errors':0}
    for n, raw in enumerate(text.splitlines(),1):
        line=raw.strip()
        if re.match(r'^>>>\s+\[',line):
            if current:
                issues.append({'line':n,'note':'new section before previous end'})
            current={'section':len(groups)+1,'header_line':n,'start':None,'end':None,'errors':0,'warnings':0}
            groups.append(current)
        elif (m:=START.fullmatch(line)) or (m:=END.fullmatch(line)):
            is_start=line.startswith('>>>')
            dt=stamp(m.group(1))
            if not current or not dt:
                issues.append({'line':n,'note':'timestamp invalid or outside section'})
                continue
            key='start' if is_start else 'end'
            if current[key] is not None:
                issues.append({'line':n,'note':'repeated timestamp'})
            current[key]=dt.isoformat(timespec='milliseconds')
            if not is_start:
                if current['start'] is None or current['end']<current['start']:
                    issues.append({'line':n,'note':'missing start or reversed timestamps'})
                current=None
        elif re.match(r'^(?:>>>|<<<)\s+Section (?:start|end)',line,re.I):
            issues.append({'line':n,'note':'unsupported timestamp format'})
        elif line.startswith('!'):
            key='errors' if line.startswith('!!!') else 'warnings'
            counts[key]+=1
            if current:current[key]+=1
            else:issues.append({'line':n,'note':'severity marker outside section'})
    if current:
        issues.append({'line':current['header_line'],'note':'section ended without closing timestamp'})
    return {'sections':groups,'counts':counts,'review_notes':issues}
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('input',type=Path)
    a=p.parse_args()
    try:
        print(json.dumps(timeline(read_bounded(a.input,1024*1024)),indent=2))
    except (ValueError,OSError) as exc:p.error(str(exc))
if __name__=='__main__':
    main()
