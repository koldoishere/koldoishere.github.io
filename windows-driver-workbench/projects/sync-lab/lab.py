"""Deterministic abstract lock and counter."""
DEMO=[["a","acquire"],["b","acquire"],["a","increment"],["a","release"],["b","acquire"],["b","increment"],["b","release"]]
def run(actions):
    if not isinstance(actions,list) or len(actions)>200: raise ValueError("Expected up to 200 actions.")
    owner=None
    counter=0
    log=[]
    for item in actions:
        if not isinstance(item,list) or len(item)!=2 or any(type(x) is not str or not x or len(x)>60 for x in item):
            raise ValueError("Expected [worker,action] pairs of short strings.")
        worker,action=item
        accepted=False
        if action=="acquire" and owner is None: owner=worker; accepted=True
        elif action=="release" and owner==worker: owner=None; accepted=True
        elif action=="increment" and owner==worker: counter+=1; accepted=True
        log.append({"worker":worker,"action":action,"accepted":accepted,"owner":owner,"counter":counter})
    return {"owner":owner,"counter":counter,"lock_released":owner is None,"history":log}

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
