"""Conceptual interrupt-priority quiz."""
QUESTIONS={
 "priority":("Higher-priority interrupt work takes precedence over lower-priority work.","true","IRQL is a priority mechanism, not a measure of CPU frequency."),
 "wait":("Every execution context can wait or block in the same way.","false","Elevated-priority contexts impose restrictions; consult the documented contract."),
 "pageable":("Pageable code is universally safe at any interrupt priority.","false","Some contexts do not allow pageable code because accessing it could require paging."),
 "contract":("Driver documentation must be consulted for context requirements.","true","Follow documented context constraints instead of guessing."),
}
DEMO={"priority":"true","wait":"false","pageable":"false","contract":"true"}
def run(answers):
    if not isinstance(answers,dict) or any(k not in QUESTIONS or v not in ("true","false") for k,v in answers.items()):
        raise ValueError("Expected object mapping known question IDs to true/false strings.")
    result=[]
    for k,(q,a,why) in QUESTIONS.items():
        chosen=answers.get(k)
        result.append({"id":k,"question":q,"answer":chosen,"correct":chosen==a,"expected":a,"explanation":why})
    return {"score":sum(x["correct"] for x in result),"total":len(result),"answered":len(answers),"questions":result}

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
