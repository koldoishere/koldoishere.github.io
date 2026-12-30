"""Fictional lifecycle toy; not a real driver."""
DEMO=["discover","start","sleep","wake","remove"]
TRANSITIONS={
 "absent":{"discover":"discovered"},
 "discovered":{"start":"active","remove":"removed"},
 "active":{"sleep":"sleeping","remove":"removed"},
 "sleeping":{"wake":"active","remove":"removed"},
 "removed":{}
}
def run(events):
    if not isinstance(events,list) or len(events)>100 or any(type(x) is not str or not x or len(x)>60 for x in events):
        raise ValueError("Expected at most 100 nonempty event strings, each at most 60 characters.")
    state="absent"
    history=[]
    for event in events:
        previous=state
        state=TRANSITIONS[state].get(event,state)
        history.append({"event":event,"from":previous,"to":state,"accepted":previous!=state})
    return {"state":state,"history":history,"rejected":sum(not x["accepted"] for x in history)}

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
