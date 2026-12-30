# Windows Driver Workbench

Fifteen independent, original driver-development support and learning projects. Built as user-mode or browser-local tools and educational simulations, not kernel drivers. They complement official Windows Driver Kit (WDK) tools; they do not replace Windows driver certification, debugger analysis or a real test system. Sample data is synthetic. The tools require no administrator rights, driver loading, process or kernel-memory access, network connection, or device manipulation.

## Try the collection

For the optional Windows-friendly desktop demo launcher, see [Workbench guide](WORKBENCH.md). The launcher runs only fixed synthetic fixtures. Use `python workbench.py --all` to run all demos headlessly, or `python validate_all.py` for project tests. Neither requires or installs a driver.

## Choose a project

| Project | Practical problem | Official grounding |
|---|---|---|
| [INF Studio](projects/inf-studio/) | Understand a limited INF metadata/section subset and find structural mistakes in authored text | [InfVerif](https://learn.microsoft.com/en-us/windows-hardware/drivers/devtest/infverif) |
| [Package Ledger](projects/package-ledger/) | Check explicit package-file hashes against a supplied release manifest, not signature trust | [Driver package components](https://learn.microsoft.com/en-us/windows-hardware/drivers/install/device-installation-files) |
| [Driver Model Guide](projects/driver-model-guide/) | Choose which official driver model documentation to read | [Choose a driver model](https://learn.microsoft.com/en-us/windows-hardware/drivers/gettingstarted/choosing-a-driver-model) |
| [SetupLog Timeline](projects/setuplog-timeline/) | Read sanitized exported installation logs with timestamps and section groupings | [SetupAPI text logs](https://learn.microsoft.com/en-us/windows-hardware/drivers/install/setupapi-text-logs) |
| [Crash Notes](projects/crash-notes/) | Organize explicitly supplied redacted text summaries without assigning causes | [Analyze a kernel-mode dump in WinDbg](https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/analyzing-a-kernel-mode-dump-file-with-windbg) |
| [Trace Explorer](projects/trace-explorer/) | Explore an exported or synthetic timing CSV, without capturing live traces | [Windows Performance Analyzer](https://learn.microsoft.com/en-us/windows-hardware/test/wpt/windows-performance-analyzer) |
| [Latency Notebook](projects/latency-notebook/) | Summarize imported timing measurements with units and distributions | [CPU analysis](https://learn.microsoft.com/en-us/windows-hardware/test/wpt/cpu-analysis) |
| [Pool Trend](projects/pool-trend/) | Compare anonymized allocation-summary trends, without diagnosing a memory leak | [PoolMon](https://learn.microsoft.com/en-us/windows-hardware/drivers/devtest/poolmon) |
| [Event Health](projects/event-health/) | Group provided sanitized hardware-event exports | [WHEA error events](https://learn.microsoft.com/windows-hardware/drivers/whea/whea-hardware-error-events) |
| [Diagnostic Redact](projects/diagnostic-redact/) | Preview and remove common identifiers from explicitly supplied log text; not a privacy guarantee | [Microsoft data protection](https://learn.microsoft.com/en-us/privacy/) |
| [Power Path](projects/power-path/) | Visualize a simplified educational PnP and power lifecycle | [Framework state machines](https://learn.microsoft.com/en-us/windows-hardware/drivers/wdf/state-machines-in-the-framework) |
| [Queue Flow](projects/queue-flow/) | Explore a fictional request queue and accounting invariants | [Managing I/O queues](https://learn.microsoft.com/en-us/windows-hardware/drivers/wdf/managing-i-o-queues) |
| [IRQL Classroom](projects/irql-classroom/) | Learn interrupt-priority concepts through isolated educational exercises | [Kernel-mode driver architecture documentation](https://learn.microsoft.com/en-us/windows-hardware/drivers/kernel/) |
| [Sync Lab](projects/sync-lab/) | Experiment with a toy synchronization and ordering model | [WDF automatic synchronization](https://learn.microsoft.com/en-us/windows-hardware/drivers/wdf/using-automatic-synchronization) |
| [Verification Desk](projects/verification-desk/) | Bind actual reported test outcomes to build IDs and dates; never infer passing evidence | [Validating Windows drivers](https://learn.microsoft.com/en-us/windows-hardware/drivers/develop/validating-universal-drivers) |

## Design principles

- Use documented workflows and original implementations, and be explicit about unsupported features.
- Accept only the user-selected input, with bounded and validated parsers. Do not send logs anywhere.
- Keep all results local, explain uncertainty, and never infer driver trust, fault cause or certification from limited metadata.
- A learning simulation is a simplified model, not a Windows component.
- Useful labels and reproducible fixtures matter more than an inflated number of repositories.

## Project goals and verification

Open each project README for its actual execution and test instructions. Tests cover synthetic fixtures; no WDK compilation, driver loading, real hardware, raw memory, or Windows kernel execution is part of this collection. A real Windows driver needs the authoritative WDK and supported SDK on an authorized isolated test environment. See [WDK download guidance](https://learn.microsoft.com/windows-hardware/drivers/download-the-wdk) and [testing a driver](https://learn.microsoft.com/en-us/windows-hardware/drivers/develop/testing-a-driver).

This collection is an original AI-assisted portfolio and developer-learning project. It does not assert that these tools are unique in the market or guarantee bug-free operation.
