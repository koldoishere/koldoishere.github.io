"""Check known skill entrypoints and run the bundled offline helper tests.

This limited portable check is not an official skill validator or a behavioral
agent evaluation. Inspect the package before installing; this does not install it.
"""
from pathlib import Path
import os, subprocess, sys, re

ROOT=Path(__file__).resolve().parent/"skills"
NAMES=("goal-contract","design-charter","research-matrix","acceptance-matrix","ui-qa","decision-record","docs-drift","test-plan","privacy-intake","release-gate","evidence-ledger","test-report-normalizer","fixture-contract","change-scope-guard","artifact-manifest","offline-link-audit","csv-quality","localization-parity","experiment-comparator","changelog-builder")
HELPERS=set(NAMES[10:])

def main():
    okay,tests=0,0;failed=[]
    for name in NAMES:
        folder=ROOT/name; entry=folder/"SKILL.md"
        try:
            if folder.is_symlink() or entry.is_symlink():raise ValueError("linked skill")
            if entry.stat().st_size>64*1024:raise ValueError("oversized entrypoint")
            text=entry.read_text(encoding="utf-8")
            parts=text.split("---",2)
            if len(parts)!=3 or parts[0].strip() or not re.search(rf"^name:\s*['\"]?{re.escape(name)}['\"]?\s*$",parts[1],re.M) or not re.search(r"^description:\s*\S+",parts[1],re.M):raise ValueError("missing matching name or description")
            if not parts[2].strip():raise ValueError("empty workflow")
            if name in HELPERS:
                result=subprocess.run([sys.executable,"-m","unittest","discover","-s","tests","-v"],cwd=folder,shell=False, capture_output=True,text=True,timeout=35,env=dict(os.environ,PYTHONDONTWRITEBYTECODE="1"))
                match=re.search(r"Ran (\d+) tests?",result.stderr)
                if result.returncode or not match or int(match.group(1))<1:raise ValueError("helper suite failed: "+result.stderr[-3000:])
                tests+=int(match.group(1))
            okay+=1; print(f"{name}: PASS")
        except (OSError,ValueError,subprocess.TimeoutExpired) as exc:
            failed.append(name);print(f"{name}: FAIL ({exc})")
    print(f"{okay}/{len(NAMES)} packages; {tests} helper test methods. No live agent invocation.")
    return int(bool(failed))

if __name__=="__main__":
    raise SystemExit(main())
