# Power Path

Explore a fictional lifecycle with a strict transition table (up to 100 events of 1–60 characters). This teaching model simplifies PnP/power; it is not an exact WDF state machine.

## Run

Python 3.9+; no dependencies. Run in this folder:

```sh
python lab.py
python -m unittest -v
```

Edit the local synthetic scenario in `example.json` and run `python lab.py --input example.json`. Input must be UTF-8 JSON, at most 64 KiB, with at most 32 container levels and no duplicate object keys. Output is JSON. Invalid input returns exit status 2 and a diagnostic.

## Reference

Official Microsoft background: [Power Path](https://learn.microsoft.com/en-us/windows-hardware/drivers/wdf/state-machines-in-the-framework). This lab is a simplified educational model, not a production implementation and not tested as a Windows kernel driver.
