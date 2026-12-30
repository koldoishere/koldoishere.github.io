from common import *
from collections import Counter
def analyze(text):
    bounded_text(text)
    fields=("timestamp","severity","source")
    if text.lstrip().startswith("["):
        def unique_object(pairs):
            obj={}
            for k,v in pairs:
                if k in obj: raise ValueError("Duplicate JSON key.")
                obj[k]=v
            return obj
        rows=json.loads(text,object_pairs_hook=unique_object)
        if not isinstance(rows,list) or not 1<=len(rows)<=MAX_ROWS or any(not isinstance(r,dict) or set(r)!=set(fields) for r in rows): raise ValueError("Invalid records.")
    else: rows=records(text,fields)
    counts=Counter(); daily=Counter(); sources=Counter()
    for r in rows:
        t=timestamp(r["timestamp"]); severity=r["severity"]
        if severity not in ("corrected","uncorrected","unknown"): raise ValueError("Unsupported severity.")
        counts[severity]+=1; daily[str(t.date())]+=1; sources[label(r["source"])]+=1
    return {"warning":"Counts reflect supplied export only, not hardware condition, diagnosis, or complete event history.","count":len(rows),"severity":dict(sorted(counts.items())),"by_utc_day":dict(sorted(daily.items())),"by_source":dict(sorted(sources.items()))}
if __name__=="__main__": main(analyze)
