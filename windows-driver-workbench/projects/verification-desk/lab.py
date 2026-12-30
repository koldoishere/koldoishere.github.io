"""Manual synthetic evidence checklist; not certification."""
REQUIRED=("build","unit_tests","review","documentation")
DEMO={"revision":"demo-v1","artifacts":[{"check":k,"revision":"demo-v1","status":"pass"} for k in REQUIRED]}
def run(data):
    if not isinstance(data,dict) or set(data)!={"revision","artifacts"}:
        raise ValueError("Expected revision and artifacts.")
    revision,entries=data["revision"],data["artifacts"]
    if type(revision) is not str or not revision.strip() or len(revision)>80 or not isinstance(entries,list) or len(entries)>len(REQUIRED):
        raise ValueError("Invalid revision or artifact list.")
    matrix={k:"missing" for k in REQUIRED}
    seen=set()
    for a in entries:
        if not isinstance(a,dict) or set(a)!={"check","revision","status"} or any(type(v) is not str or not v.strip() or len(v)>80 for v in a.values()):
            raise ValueError("Invalid evidence row.")
        k=a["check"]
        if k not in REQUIRED or k in seen or a["status"] not in ("pass","fail","not-run"):
            raise ValueError("Unknown or duplicate evidence row.")
        seen.add(k)
        matrix[k]="stale" if a["revision"]!=revision else a["status"]
    return {"revision":revision,"matrix":matrix,"local_checklist_complete":all(v=="pass" for v in matrix.values()),"certified":False}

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
