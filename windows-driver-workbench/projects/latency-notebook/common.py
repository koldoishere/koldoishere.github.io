"""Input utilities shared as a self-contained copy in each educational project."""
import csv, json, math, stat
from pathlib import Path
from datetime import datetime
MAX_BYTES=256*1024
MAX_ROWS=5000
def read_text(path):
    p=Path(path)
    info=p.lstat()
    if not stat.S_ISREG(info.st_mode) or info.st_size>MAX_BYTES:
        raise ValueError("Input must be a regular file no larger than 256 KiB.")
    with p.open("rb") as f:
        data=f.read(MAX_BYTES+1)
    if len(data)>MAX_BYTES: raise ValueError("File limit exceeded.")
    return data.decode("utf-8-sig")
def bounded_text(text):
    if not isinstance(text,str) or len(text)>MAX_BYTES or len(text.encode("utf-8"))>MAX_BYTES:
        raise ValueError("Input must be UTF-8 text no larger than 256 KiB.")
    return text
def records(text, fields):
    import io
    reader=csv.DictReader(io.StringIO(bounded_text(text)), strict=True)
    if reader.fieldnames!=list(fields):
        raise ValueError("Unexpected columns; use the documented schema.")
    rows=[]
    for row in reader:
        if len(rows)>=MAX_ROWS: raise ValueError("Row limit exceeded.")
        if None in row or None in row.values(): raise ValueError("Malformed row.")
        rows.append(row)
    if not rows: raise ValueError("No data rows.")
    return rows
def number(s, maximum=1e12):
    if not isinstance(s,(str,int,float)) or isinstance(s,bool): raise ValueError("Invalid number.")
    x=float(s)
    if not math.isfinite(x) or x<0 or x>maximum: raise ValueError("Number outside supported range.")
    return x
def integer(s, maximum=1e12):
    # Avoid binary floating-point rounding accepting a fractional byte count.
    from decimal import Decimal, InvalidOperation
    if not isinstance(s,(str,int,float)) or isinstance(s,bool): raise ValueError("Invalid integer.")
    try: x=Decimal(str(s))
    except InvalidOperation as exc: raise ValueError("Invalid integer.") from exc
    if not x.is_finite() or x<0 or x>maximum or x!=x.to_integral_value():
        raise ValueError("Expected nonnegative bounded integer.")
    return int(x)
def label(s):
    if not isinstance(s,str) or not 1<=len(s)<=64 or not all(c.isascii() and (c.isalnum() or c in " _.-") for c in s):
        raise ValueError("Invalid label.")
    return s
def timestamp(s):
    if not isinstance(s,str) or len(s)>40: raise ValueError("Invalid ISO timestamp.")
    d=datetime.fromisoformat(s.replace("Z","+00:00"))
    if d.utcoffset() is None: raise ValueError("Timestamp must include UTC offset.")
    from datetime import timezone
    return d.astimezone(timezone.utc)
def percentile(values,p):
    if not values: raise ValueError("Empty sample.")
    a=sorted(values); pos=(len(a)-1)*p; i=int(pos)
    return a[i]+(a[min(i+1,len(a)-1)]-a[i])*(pos-i)
def main(analyze):
    import argparse,sys
    p=argparse.ArgumentParser(description="Offline synthetic/exported diagnostics educational analyzer.")
    p.add_argument("input",help="Explicit UTF-8 local file")
    a=p.parse_args()
    try: print(json.dumps(analyze(read_text(a.input)),indent=2,allow_nan=False))
    except (OSError,ValueError,TypeError,csv.Error,OverflowError,RecursionError):
        print("Invalid or unsupported input. Verify the documented schema and file size.",file=sys.stderr)
        raise SystemExit(2)
