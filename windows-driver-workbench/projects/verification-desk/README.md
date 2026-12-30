# Verification Desk

A manual checklist classifies fictional artifacts as pass, fail, stale, missing or not run. Only explicitly current passing entries meet this local model; no certification, actual test execution or Windows verification is claimed.

## Run

Python 3.9+; no dependencies. Run in this folder:

```sh
python lab.py
python -m unittest -v
```

Edit the local synthetic scenario in `example.json` and run `python lab.py --input example.json`. Input must be UTF-8 JSON, at most 64 KiB, with at most 32 container levels and no duplicate object keys. Output is JSON. Invalid input returns exit status 2 and a diagnostic.

## Reference

Official Microsoft background: [Verification Desk](https://learn.microsoft.com/en-us/windows-hardware/drivers/develop/validating-windows-drivers). This lab is a simplified educational model, not a production implementation and not tested as a Windows kernel driver.
