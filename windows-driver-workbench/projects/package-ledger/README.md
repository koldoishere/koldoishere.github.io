# Package Ledger
Compare SHA-256 hashes of explicitly listed, regular local files with a manifest you prepared. Lists mismatch, missing/unreadable or unrequested entries; no directory discovery.
```sh
python tool.py fixtures fixtures/manifest.json alpha.txt beta.txt
python -m unittest -v
```
Manifest is a UTF-8 JSON object mapping filenames to 64 hexadecimal characters. Specify simple filenames directly in the chosen folder, max 100 entries, 32 MiB/file. Intended for a trusted, static local folder, not concurrent/adversarial filesystem changes. No signatures, signing, installation, device access or trust validation: matching a supplied checksum proves only equality to that supplied checksum. It cannot establish publisher identity, integrity of a manifest itself or package installability.
Reference on package components: https://learn.microsoft.com/en-us/windows-hardware/drivers/install/components-of-a-driver-package

Input boundary: explicit regular local files only (non-symlink/reparse-point leaf); bounded UTF-8 reads. Intended for trusted, static local input, not adversarial filesystem races.
JSON with duplicate literal keys is rejected.
Case-insensitive duplicate requested names and manifest names are rejected; use exact matching spelling.
