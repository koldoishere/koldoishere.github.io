from common import *
from collections import defaultdict
def analyze(text):
    snapshots=defaultdict(dict)
    for r in records(text,("timestamp","tag","bytes")):
        t=timestamp(r["timestamp"]); k=label(r["tag"]); v=integer(r["bytes"])
        if k in snapshots[t]: raise ValueError("Duplicate tag at timestamp.")
        snapshots[t][k]=v
    timeline=[]
    previous=None
    for t,tags in sorted(snapshots.items()):
        total=sum(tags.values())
        comparable=previous is not None and set(previous)==set(tags)
        timeline.append({"timestamp":t.isoformat(),"total_bytes":total,"tags":len(tags),"change_bytes":total-sum(previous.values()) if comparable else None})
        previous=tags
    return {"warning":"Missing or changing coverage prevents comparison; change is not a leak diagnosis.","timeline":timeline}
if __name__=="__main__": main(analyze)
