"""Synthetic queue conservation model."""
DEMO=[["submit","A"],["submit","B"],["dispatch","A"],["cancel","B"],["complete","A"]]
def run(events):
    if not isinstance(events,list) or len(events)>200: raise ValueError("Expected up to 200 actions.")
    states={}
    history=[]
    for pair in events:
        if not isinstance(pair,list) or len(pair)!=2 or any(type(x) is not str or not x or len(x)>60 for x in pair):
            raise ValueError("Each action requires two short strings.")
        op,key=pair
        old=states.get(key)
        new=None
        if op=="submit" and old is None: new="pending"
        elif op=="dispatch" and old=="pending": new="running"
        elif op=="cancel" and old in ("pending","running"): new="cancelled"
        elif op=="complete" and old=="running": new="completed"
        if new: states[key]=new
        counts={s:list(states.values()).count(s) for s in ("pending","running","cancelled","completed")}
        history.append({"action":op,"id":key,"accepted":new is not None,"counts":counts})
    counts={s:list(states.values()).count(s) for s in ("pending","running","cancelled","completed")}
    return {"states":states,"counts":counts,"submitted":len(states),"conserved":sum(counts.values())==len(states),"history":history}

def load_scenario(path):
    """Read a bounded local JSON scenario; reject ambiguous duplicate keys."""
    import json

    def unique_pairs(pairs):
        result = {}
        for key, value in pairs:
            if key in result:
                raise ValueError("Duplicate JSON object key.")
            result[key] = value
        return result

    with open(path, "rb") as f:
        raw = f.read(65537)
    if len(raw) > 65536:
        raise ValueError("Scenario exceeds 64 KiB.")
    source = raw.decode("utf-8")
    # Count container nesting outside quoted strings before invoking the decoder.
    depth = 0
    quoted = False
    escaped = False
    for character in source:
        if quoted:
            if escaped:
                escaped = False
            elif character == chr(92):
                escaped = True
            elif character == '"':
                quoted = False
        elif character == '"':
            quoted = True
        elif character in "[{":
            depth += 1
            if depth > 32:
                raise ValueError("Scenario nesting exceeds 32 levels.")
        elif character in "]}":
            depth -= 1
    try:
        return json.loads(source, object_pairs_hook=unique_pairs)
    except RecursionError as exc:
        raise ValueError("Scenario nesting too deep.") from exc


if __name__ == "__main__":
    import argparse, json, sys
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", help="Local JSON scenario; omit for synthetic example")
    args = parser.parse_args()
    try:
        if args.input:
            data=load_scenario(args.input)
        else:
            data=DEMO
        print(json.dumps(run(data),indent=2))
    except (ValueError, OSError, TypeError) as exc:
        print("Invalid input: "+str(exc),file=sys.stderr)
        sys.exit(2)
