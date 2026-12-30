from common import *
from collections import defaultdict
def analyze(text):
    grouped=defaultdict(list)
    rows=records(text,("kind","total","unit"))
    for r in rows:
        if r["kind"] not in ("DPC","ISR"): raise ValueError("Unsupported kind.")
        scale={"us":1,"ms":1000}.get(r["unit"])
        if scale is None: raise ValueError("Unsupported unit.")
        grouped[r["kind"]].append(number(r["total"],1e9)*scale)
    return {"units":"us","interpretation":"Percentiles are of supplied aggregate observations, not individual events.","groups":{k:{"count":len(v),"p50":percentile(v,.5),"p95":percentile(v,.95),"max":max(v)} for k,v in sorted(grouped.items())}}
if __name__=="__main__": main(analyze)
