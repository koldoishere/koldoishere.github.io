from common import *
from collections import defaultdict
def analyze(text, category=None):
    rows=records(text,("category","duration_ms"))
    grouped=defaultdict(list)
    for r in rows: grouped[label(r["category"])].append(number(r["duration_ms"],1e9))
    if category is not None:
        label(category)
        grouped={k:v for k,v in grouped.items() if k==category}
    return {"units":"ms","sample_count":sum(map(len,grouped.values())),"categories":{k:{"count":len(v),"total":sum(v),"p50":percentile(v,.5),"p95":percentile(v,.95),"max":max(v)} for k,v in sorted(grouped.items())}}
if __name__=="__main__":
    import argparse,sys
    p=argparse.ArgumentParser(description="Analyze offline timing CSV.")
    p.add_argument("input")
    p.add_argument("--category",help="Exact case-sensitive category filter.")
    a=p.parse_args()
    try: print(json.dumps(analyze(read_text(a.input),a.category),indent=2,allow_nan=False))
    except (OSError,ValueError,TypeError,csv.Error,OverflowError,RecursionError):
        print("Invalid or unsupported input. Verify the documented schema and file size.",file=sys.stderr)
        raise SystemExit(2)

