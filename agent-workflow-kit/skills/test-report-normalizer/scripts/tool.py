import argparse, json, sys
from pathlib import Path
MAX_BYTES = 2 * 1024 * 1024

def read_input(path):
    p=Path(path)
    if not p.is_file() or p.is_symlink():
        raise ValueError("input must be a regular file, not a symlink")
    with p.open("rb") as f:
        data=f.read(MAX_BYTES+1)
    if len(data)>MAX_BYTES:
        raise ValueError("input exceeds 2 MiB")
    return data

def load_json(path):
    def uniq(pairs):
        result={}
        for key,value in pairs:
            if key in result: raise ValueError("duplicate JSON key")
            result[key]=value
        return result
    def reject(value):
        raise ValueError("nonfinite JSON number")
    return json.loads(read_input(path).decode("utf-8"), object_pairs_hook=uniq, parse_constant=reject)

def require(condition, message):
    if not condition: raise ValueError(message)

def main(argv=None):
    parser=argparse.ArgumentParser(description=DESCRIPTION)
    parser.add_argument("input", help="explicit input file")
    configure(parser)
    args=parser.parse_args(argv)
    try:
        output=run(args)
    except (ValueError, OSError, UnicodeError, RecursionError) as err:
        output={"ok":False, "error":str(err)}
    print(json.dumps(output, sort_keys=True, ensure_ascii=True, allow_nan=False))
    return 0 if output.get("ok") else 1


import xml.etree.ElementTree as ET
DESCRIPTION="Normalize JUnit XML"
def configure(parser): pass
def run(args):
    data=read_input(args.input).decode("utf-8")
    require("<!DOCTYPE" not in data.upper() and "<!ENTITY" not in data.upper(),"DTD and entity declarations forbidden")
    try: root=ET.fromstring(data)
    except ET.ParseError as err: raise ValueError(f"invalid XML: {err}") from err
    require(root.tag in ("testsuite","testsuites"),"expected testsuite or testsuites root")
    def visit(node,depth=0):
        require(depth<=64,"XML suite depth exceeds 64")
        counts={"tests":0,"failures":0,"errors":0,"skipped":0,"passed":0}
        for child in node:
            if child.tag in ("testsuite","testsuites"):
                subtotal=visit(child,depth+1)
                for key in counts: counts[key]+=subtotal[key]
            elif child.tag=="testcase":
                require(node.tag=="testsuite","testcase outside testsuite")
                require(bool(child.get("name","").strip()),"testcase missing name")
                protected={"testsuite","testsuites","testcase","failure","error","skipped"}
                require(not any(desc.tag in protected for node in child for desc in node.iter() if desc is not node),"unexpected nested test structure or outcome")
                require(not any(n.tag in ("testsuite","testsuites","testcase") for n in child),"testcase contains nested test structure")
                statuses=[n.tag for n in child if n.tag in ("failure","error","skipped")]
                require(len(statuses)<=1,"testcase has conflicting outcome markers")
                key={"failure":"failures","error":"errors","skipped":"skipped"}.get(statuses[0] if statuses else "", "passed")
                counts["tests"]+=1
                counts[key]+=1
            else:
                require(not any(desc.tag in ("testsuite","testsuites","testcase") for desc in child.iter()),"unexpected nested test structure")
        for key in ("tests","failures","errors","skipped","passed"):
            if key in node.attrib:
                try: declared=int(node.attrib[key])
                except ValueError as err: raise ValueError(f"invalid declared {key}") from err
                require(declared==counts[key],f"declared {key} mismatch")
        return counts
    counts=visit(root)
    require(counts["tests"]>0,"empty test report")
    return {"ok":True,"all_passed":counts["passed"]==counts["tests"],**counts}

if __name__=="__main__":
    raise SystemExit(main())
