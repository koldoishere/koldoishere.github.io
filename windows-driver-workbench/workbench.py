"""Offline synthetic demonstration launcher for Windows Driver Workbench."""
import argparse
import json
from pathlib import Path
import queue
import subprocess
import sys
import tempfile
import threading
import time

ROOT = Path(__file__).resolve().parent / "projects"
TIMEOUT = 8
MAX_OUT = 65536
MS = "https://learn.microsoft.com/en-us/windows-hardware/"
# No user-supplied commands, parameters or paths are passed to child programs.
PROJECTS = {
    "inf-studio": ("INF Studio", "01 / PACKAGE & INSTALLATION", "Inspect a synthetic INF file for limited metadata and section checks.", "drivers/devtest/infverif", ("tool.py", "fixtures/valid.inf")),
    "package-ledger": ("Package Ledger", "01 / PACKAGE & INSTALLATION", "Compare explicit sample files against a local hash manifest; not a signature check.", "drivers/install/components-of-a-driver-package", ("tool.py", "fixtures", "fixtures/manifest.json", "alpha.txt", "beta.txt")),
    "driver-model-guide": ("Driver Model Guide", "01 / PACKAGE & INSTALLATION", "Follow an educational questionnaire to the appropriate documentation.", "drivers/gettingstarted/choosing-a-driver-model", ("tool.py", "--answers", "fixtures/umdf.json")),
    "setuplog-timeline": ("SetupLog Timeline", "01 / PACKAGE & INSTALLATION", "Group a fictional installation timeline into sections and events.", "drivers/install/setupapi-text-logs", ("tool.py", "fixtures/clean.txt")),
    "crash-notes": ("Crash Notes", "02 / DIAGNOSTIC ANALYSIS", "Organize synthetic, redacted summaries without inferring a cause.", "drivers/debugger/analyzing-a-kernel-mode-dump-file-with-windbg", ("tool.py", "fixtures/summaries.txt")),
    "trace-explorer": ("Trace Explorer", "02 / DIAGNOSTIC ANALYSIS", "Explore synthetic duration observations by category.", "test/wpt/event-tracing-for-windows", ("app.py", "fixtures/good.csv")),
    "latency-notebook": ("Latency Notebook", "02 / DIAGNOSTIC ANALYSIS", "Summarize synthetic timing distributions and observations.", "test/wpt/cpu-analysis", ("app.py", "fixtures/good.csv")),
    "pool-trend": ("Pool Trend", "02 / DIAGNOSTIC ANALYSIS", "Compare fictional allocation-summary trends without diagnosing a leak.", "drivers/devtest/poolmon", ("app.py", "fixtures/good.csv")),
    "event-health": ("Event Health", "02 / DIAGNOSTIC ANALYSIS", "Group synthetic hardware-event records without interpreting real hardware.", "drivers/whea/whea-hardware-error-events", ("app.py", "fixtures/good.csv")),
    "diagnostic-redact": ("Diagnostic Redact", "02 / DIAGNOSTIC ANALYSIS", "Preview masking of identifiers in fictional text; not a privacy guarantee.", "drivers/install/setupapi-text-logs", ("app.py", "fixtures/good.txt")),
    "power-path": ("Power Path", "03 / EDUCATIONAL MODELS", "Observe an isolated, simplified power lifecycle model.", "drivers/wdf/state-machines-in-the-framework", ("lab.py", "--input", "example.json")),
    "queue-flow": ("Queue Flow", "03 / EDUCATIONAL MODELS", "Explore a fictional request queue and its accounting invariants.", "drivers/wdf/managing-i-o-queues", ("lab.py", "--input", "example.json")),
    "irql-classroom": ("IRQL Classroom", "03 / EDUCATIONAL MODELS", "Learn priority concepts through an isolated educational model.", "drivers/kernel/managing-hardware-priorities", ("lab.py", "--input", "example.json")),
    "sync-lab": ("Sync Lab", "03 / EDUCATIONAL MODELS", "Explore a toy synchronization and ordering model.", "drivers/wdf/using-automatic-synchronization", ("lab.py", "--input", "example.json")),
    "verification-desk": ("Verification Desk", "03 / EDUCATIONAL MODELS", "Associate fictional test evidence with build IDs and reported outcomes.", "drivers/develop/validating-windows-drivers", ("lab.py", "--input", "example.json")),
}


def run_demo(slug):
    if slug not in PROJECTS:
        raise ValueError("Unknown project")
    start = time.monotonic()
    args = PROJECTS[slug][4]
    cwd = ROOT / slug
    result = {"project": slug, "ok": False}
    try:
        if cwd.is_symlink() or not cwd.is_dir() or (cwd / args[0]).is_symlink():
            raise ValueError("Missing or linked project path")
        if ROOT.is_symlink():
            raise ValueError("Linked projects path")
        # Output is spooled to temporary files. Only fixed fixture commands run;
        # no arbitrary files, environment capture, or shell interpolation.
        with tempfile.TemporaryFile() as out, tempfile.TemporaryFile() as err:
            proc = subprocess.run([sys.executable, "-B", *args], cwd=cwd,
                                  stdin=subprocess.DEVNULL, stdout=out, stderr=err,
                                  shell=False, timeout=TIMEOUT, check=False)
            result["exit_code"] = proc.returncode
            out.seek(0)
            err.seek(0)
            data, errors = out.read(MAX_OUT + 1), err.read(MAX_OUT + 1)
            if len(data) > MAX_OUT or len(errors) > MAX_OUT:
                raise ValueError("Demo output exceeds display limit")
            if errors:
                result["stderr"] = errors.decode("utf-8", errors="replace")
            try:
                result["output"] = json.loads(data.decode("utf-8"))
                result["ok"] = proc.returncode == 0
            except (UnicodeDecodeError, json.JSONDecodeError):
                result["error"] = "Demo did not return valid JSON"
    except (OSError, subprocess.TimeoutExpired, ValueError) as exc:
        result["error"] = str(exc)
    result["elapsed_ms"] = round((time.monotonic() - start) * 1000)
    return result


def cli():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--list", action="store_true", help="List available synthetic demos")
    mode.add_argument("--demo", choices=PROJECTS, help="Run one fixed synthetic demo")
    mode.add_argument("--all", action="store_true", help="Run all 15 fixed synthetic demos")
    args = parser.parse_args()
    if args.list:
        print(json.dumps([{"slug": s, "name": p[0], "category": p[1]} for s, p in PROJECTS.items()], indent=2))
        return 0
    if args.demo:
        result = run_demo(args.demo)
        print(json.dumps(result, indent=2))
        return 0 if result["ok"] else 1
    if args.all:
        results = [run_demo(s) for s in PROJECTS]
        passed = sum(r["ok"] for r in results)
        print(json.dumps({"passed": passed, "total": len(results), "results": results}, indent=2))
        return 0 if passed == len(results) else 1
    try:
        return gui()
    except (ImportError, RuntimeError) as exc:
        print(f"GUI unavailable: {exc}. Use --list, --demo SLUG, or --all.", file=sys.stderr)
        return 2


def gui():
    import tkinter as tk
    from tkinter import ttk
    try:
        root = tk.Tk()
    except tk.TclError as exc:
        raise RuntimeError(str(exc)) from exc
    root.title("Windows Driver Workbench · Synthetic labs")
    root.geometry("1060x730")
    root.minsize(810, 560)
    dark = True
    active = None
    messages = queue.Queue()
    colors = {}
    style = ttk.Style(root)
    style.theme_use("clam")

    outer = ttk.Frame(root, padding=24)
    outer.pack(fill="both", expand=True)
    header = ttk.Frame(outer)
    header.pack(fill="x", pady=(0, 18))
    ttk.Label(header, text="DRIVER WORKBENCH", style="Eyebrow.TLabel").pack(anchor="w")
    ttl = ttk.Frame(header)
    ttl.pack(fill="x", pady=(6, 0))
    ttk.Label(ttl, text="A hands-on laboratory", style="Title.TLabel").pack(side="left")
    theme_button = ttk.Button(ttl, text="Light mode")
    theme_button.pack(side="right")
    ttk.Label(header, text="15 projects  •  Offline synthetic fixtures  •  No elevated access",
              style="Muted.TLabel").pack(anchor="w", pady=(5, 0))
    body = ttk.Panedwindow(outer, orient="horizontal")
    body.pack(fill="both", expand=True)
    left = ttk.Frame(body, padding=(0, 0, 16, 0))
    right = ttk.Frame(body, padding=(14, 0, 0, 0))
    body.add(left, weight=1)
    body.add(right, weight=3)
    ttk.Label(left, text="PROJECT INDEX", style="Eyebrow.TLabel").pack(anchor="w", pady=(0, 8))
    tree = ttk.Treeview(left, show="tree", selectmode="browse")
    tree.pack(fill="both", expand=True)
    group = ""
    group_ids = []
    for slug, p in PROJECTS.items():
        if p[1] != group:
            group = p[1]
            gid = "section-" + str(len(group_ids))
            group_ids.append(gid)
            tree.insert("", "end", iid=gid, text=group, open=True)
        tree.insert(gid, "end", iid=slug, text=p[0])
    ttk.Label(left, text="↑ ↓  Select    |    Enter  Run", style="Muted.TLabel").pack(anchor="w", pady=(10, 0))

    category = ttk.Label(right, style="Eyebrow.TLabel")
    category.pack(anchor="w", pady=(0, 6))
    title = ttk.Label(right, style="Title.TLabel")
    title.pack(anchor="w")
    description = ttk.Label(right, wraplength=470, justify="left")
    description.pack(fill="x", pady=(10, 14))
    ttk.Label(right, text="MICROSOFT LEARN / OFFICIAL BACKGROUND", style="Eyebrow.TLabel").pack(anchor="w")
    source = ttk.Label(right, style="Muted.TLabel", wraplength=470, justify="left")
    source.pack(fill="x", pady=(5, 15))
    actions = ttk.Frame(right)
    actions.pack(fill="x", pady=(0, 12))
    run_button = ttk.Button(actions, text="Run synthetic demo", style="Accent.TButton")
    run_button.pack(side="left")
    copy_button = ttk.Button(actions, text="Copy JSON")
    copy_button.pack(side="right")
    ttk.Label(right, text="DEMO OUTPUT / JSON", style="Eyebrow.TLabel").pack(anchor="w", pady=(0, 6))
    console_frame = ttk.Frame(right)
    console_frame.pack(fill="both", expand=True)
    scroll = ttk.Scrollbar(console_frame, orient="vertical")
    console = tk.Text(console_frame, wrap="word", relief="flat", padx=12, pady=12,
                      height=10, font=("Consolas", 11), yscrollcommand=scroll.set)
    scroll.configure(command=console.yview)
    scroll.pack(side="right", fill="y")
    console.pack(side="left", fill="both", expand=True)
    status = ttk.Label(outer, text="Ready", style="Muted.TLabel")
    status.pack(fill="x", pady=(13, 0))

    def output(value):
        console.configure(state="normal")
        console.delete("1.0", "end")
        console.insert("1.0", value)
        console.configure(state="disabled")

    def apply_theme():
        colors.update(dict(bg="#111827", fg="#E5EDF9", muted="#9CAFC8", surface="#09111F",
                           accent="#5EEAD4", active="#204A61", accent_fg="#092720") if dark else
                      dict(bg="#F1F5F9", fg="#162337", muted="#475569", surface="#FFFFFF",
                           accent="#087C70", active="#D5E9EA", accent_fg="#FFFFFF"))
        style.configure(".", background=colors["bg"], foreground=colors["fg"], font=("Segoe UI", 10))
        style.configure("TLabel", background=colors["bg"], foreground=colors["fg"])
        style.configure("Title.TLabel", font=("Segoe UI", 22, "bold"))
        style.configure("Eyebrow.TLabel", foreground=colors["muted"], font=("Segoe UI", 10, "bold"))
        style.configure("Muted.TLabel", foreground=colors["muted"])
        style.configure("TButton", padding=(13, 8), borderwidth=1)
        style.map("TButton", background=[("active", colors["active"])])
        style.configure("Accent.TButton", background=colors["accent"], foreground=colors["accent_fg"], padding=(15, 9))
        style.map("Accent.TButton", background=[("active", colors["active"])], foreground=[("active", colors["fg"])])
        style.configure("Treeview", fieldbackground=colors["surface"], background=colors["surface"], foreground=colors["fg"], rowheight=32, borderwidth=0)
        style.map("Treeview", background=[("selected", colors["active"])], foreground=[("selected", colors["fg"])])
        console.configure(bg=colors["surface"], fg=colors["fg"], insertbackground=colors["fg"], selectbackground=colors["active"], selectforeground=colors["fg"])
        root.configure(bg=colors["bg"])
        theme_button.configure(text="Light mode" if dark else "Dark mode")

    def toggle():
        nonlocal dark
        dark = not dark
        apply_theme()

    def select(_event=None):
        chosen = tree.selection()
        if not chosen or chosen[0] not in PROJECTS:
            run_button.configure(state="disabled")
            return
        p = PROJECTS[chosen[0]]
        category.configure(text=p[1])
        title.configure(text=p[0])
        description.configure(text=p[2])
        source.configure(text=MS + p[3])
        if active is None:
            run_button.configure(state="normal")
            output("Select Run synthetic demo to see the fixed fixture's JSON result.")
            copy_button.configure(state="disabled")
            status.configure(text=f"Ready · {p[0]}")

    def start(_event=None):
        nonlocal active
        chosen = tree.selection()
        if active is not None or not chosen or chosen[0] not in PROJECTS:
            return
        active = chosen[0]
        run_button.configure(state="disabled")
        copy_button.configure(state="disabled")
        tree.configure(selectmode="none")
        status.configure(text=f"Running · {PROJECTS[active][0]}…")
        output("Executing bundled fixture…")
        slug = active
        threading.Thread(target=lambda: messages.put(run_demo(slug)), daemon=True).start()

    def poll():
        nonlocal active
        try:
            result = messages.get_nowait()
        except queue.Empty:
            pass
        else:
            active = None
            tree.configure(selectmode="browse")
            run_button.configure(state="normal")
            copy_button.configure(state="normal")
            output(json.dumps(result, indent=2, ensure_ascii=False))
            status.configure(text=f"{'Completed' if result['ok'] else 'Demo error'} · {PROJECTS[result['project']][0]} · {result['elapsed_ms']} ms")
        root.after(75, poll)

    def copy_json():
        root.clipboard_clear()
        root.clipboard_append(console.get("1.0", "end-1c"))
        status.configure(text="Copied displayed JSON to clipboard.")

    def resize(event):
        description.configure(wraplength=max(180, event.width - 20))
        source.configure(wraplength=max(180, event.width - 20))

    tree.bind("<<TreeviewSelect>>", select)
    tree.bind("<Return>", start)
    root.bind("<Control-Return>", start)
    run_button.configure(command=start)
    copy_button.configure(command=copy_json)
    theme_button.configure(command=toggle)
    right.bind("<Configure>", resize)
    apply_theme()
    first = next(iter(PROJECTS))
    tree.selection_set(first)
    tree.focus(first)
    tree.focus_set()
    select()
    root.after(75, poll)
    root.mainloop()
    return 0


if __name__ == "__main__":
    raise SystemExit(cli())
