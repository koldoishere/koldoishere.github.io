import argparse
import json
import sys
from pathlib import Path

MAX_BYTES = 1_000_000

def read_text(path):
    path = Path(path)
    if not path.is_file() or path.is_symlink(): raise ValueError("input must be regular file, not a symlink")
    with path.open("rb") as file:
        data = file.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES: raise ValueError("input exceeds byte limit")
    return data.decode("utf-8")

def pairs(items):
    result = {}
    for key, value in items:
        if key in result: raise ValueError("duplicate JSON key")
        result[key] = value
    return result

def read_json(path):
    return json.loads(read_text(path), object_pairs_hook=pairs, parse_constant=lambda _: (_ for _ in ()).throw(ValueError("nonfinite JSON number")))

def run(check):
    try:
        result = check()
        print(json.dumps(result, sort_keys=True, ensure_ascii=True, allow_nan=False))
        return 0 if result["status"] == "pass" else 1
    except (OSError, ValueError, RuntimeError, TypeError, OverflowError):
        print(json.dumps({"status": "invalid", "error": "invalid or unsupported input"}))
        return 2
import re
from urllib.parse import unquote, urlsplit
PATTERN = re.compile(r"!?\[[^\[\]\n]*\]\(([^\s()]+)\)")
def audit(root, files):
    root = Path(root).resolve(strict=True)
    if not root.is_dir() or len(files) > 100 or not files: raise ValueError("root/files")
    issues=[]; checked=0; skipped=0; total_bytes=0; total_links=0
    for i, filename in enumerate(files):
        rel=Path(filename)
        selected=root / rel
        if selected.is_symlink(): raise ValueError("document is symlink")
        path=selected.resolve()
        if rel.is_absolute() or not path.is_relative_to(root): raise ValueError("document outside root")
        if not path.is_file(): raise ValueError("document not file")
        content=read_text(path)
        total_bytes+=len(content.encode("utf-8"))
        matches=list(PATTERN.finditer(content))
        total_links+=len(matches)
        if len(matches)>5000 or total_links>20000 or total_bytes>10*MAX_BYTES: raise ValueError("audit budget exceeded")
        line=1; last=0
        for match in matches:
            target=match.group(1)
            line+=content.count("\n",last,match.start()); last=match.start()
            try: parsed=urlsplit(target)
            except ValueError:
                checked+=1; issues.append({"document":i+1,"line":line,"kind":"unsafe_target"}); continue
            if target.startswith("#") or parsed.scheme in {"https","http","mailto"}:
                skipped+=1; continue
            checked+=1
            try:
                if re.search(r"%(?![0-9a-fA-F]{2})",parsed.path): raise ValueError("invalid percent escape")
                decoded=unquote(parsed.path,errors="strict")
                if parsed.scheme or parsed.netloc or parsed.query or not decoded or "\\" in decoded or "\x00" in decoded or Path(decoded).is_absolute():
                    raise ValueError("unsupported target")
                destination=(path.parent / decoded).resolve()
                if not destination.is_relative_to(root): raise ValueError("outside root")
                if not destination.exists(): issues.append({"document":i+1,"line":line,"kind":"missing_target"})
            except (ValueError,OSError,RuntimeError):
                issues.append({"document":i+1,"line":line,"kind":"unsafe_target"})
    return {"status":"fail" if issues else "pass","checked":checked,"skipped":skipped,"issues":issues}
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--root",required=True);p.add_argument("files",nargs="+");a=p.parse_args();sys.exit(run(lambda:audit(a.root,a.files)))
