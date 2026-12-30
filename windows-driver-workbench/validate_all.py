"""Run the bundled synthetic unit tests only. No privilege or device access."""
from pathlib import Path
import os, re, subprocess, sys

ROOT = Path(__file__).resolve().parent / "projects"
PROJECTS = ("inf-studio","package-ledger","driver-model-guide","setuplog-timeline","crash-notes","trace-explorer","latency-notebook","pool-trend","event-health","diagnostic-redact","power-path","queue-flow","irql-classroom","sync-lab","verification-desk")

def main():
    count, failures = 0, []
    for slug in PROJECTS:
        folder=ROOT/slug
        if not folder.is_dir() or folder.is_symlink():
            failures.append(slug); print(f"{slug}: missing or linked project"); continue
        try:
            process=subprocess.run([sys.executable,"-m","unittest","discover","-v"], cwd=folder, shell=False, capture_output=True, text=True, timeout=35, env=dict(os.environ,PYTHONDONTWRITEBYTECODE="1"))
        except subprocess.TimeoutExpired:
            failures.append(slug); print(f"{slug}: timeout"); continue
        match=re.search(r"Ran (\d+) tests?",process.stderr)
        if process.returncode or not match:
            failures.append(slug); print(f"{slug}: FAIL"); print(process.stderr[-6000:]); continue
        tested=int(match.group(1))
        if tested<1:
            failures.append(slug); print(f"{slug}: no tests executed"); continue
        count+=tested
        print(f"{slug}: {tested} tests PASS")
    print(f"{len(PROJECTS)-len(failures)}/{len(PROJECTS)} suites; {count} successful test methods. No Windows kernel or WDK run.")
    return int(bool(failures))

if __name__=="__main__":
    raise SystemExit(main())
