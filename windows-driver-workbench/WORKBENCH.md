# Windows Driver Workbench — desktop launchpad

Explore all fifteen original projects from one optional Tkinter desktop launcher. It has a categorized project index, Microsoft Learn background references, dark/light themes, a JSON console and copy action. Demos run in a background thread; each uses only its bundled synthetic sample.

## Start

Python 3.9+ recommended. No third-party packages required. Tk is optional; CLI mode works without it.

From the collection root:

```sh
python workbench.py
python workbench.py --list
python workbench.py --demo inf-studio
python workbench.py --all
python -B -m unittest -v test_workbench
```

Choose a project using the tree, then press Enter or select **Run synthetic demo**. Ctrl+Enter is also supported. Official references are displayed for manual consultation; the launcher does not open a browser. Use **Copy JSON** to copy the result to the clipboard.

## Boundaries

The launcher accepts only predefined project names and fixed bundled sample commands. It uses the current Python interpreter without a shell, a per-project working directory, closed stdin and an eight-second timeout. Child output is collected locally in temporary files, with at most 64 KiB per stream read for display. It does not select arbitrary inputs or interact with real hardware, logs, drivers, kernel memory, network services, or privileged system functions. The independent CLI utilities have their own documented inputs and limitations. Execute trusted source distributions only.

These are user-mode helpers and educational models, not compiled Windows kernel drivers. Neither running a fixture nor a passing unit-test result establishes driver certification, Windows device compatibility, or bug-free operation.

## Verification

On Linux, all 15 bundled demo commands returned valid JSON and exit status zero. All individual project unit suites passed on a repeated independent run. The launcher's own tests cover catalog metadata, fixed commands, timeout behavior, output limits, rejected slugs and CLI operation. Tkinter 9.0 imported, but no graphical display was available; actual GUI rendering, keyboard interactions and Windows execution remain unverified.
