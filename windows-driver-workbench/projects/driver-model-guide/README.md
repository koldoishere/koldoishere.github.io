# Driver Model Guide
Interactive three-question design-review guide. Helps students identify whether to consult class-specific technologies, look at UMDF, review KMDF, or collect more evidence before choosing a documented model.
```sh
python tool.py
python tool.py --answers fixtures/umdf.json
python -m unittest -v
```
All questions are about *documented* support and requirements, not guessed hardware traits. This deliberately conservative educational discussion does not establish compatibility, recommend an implementation, or install or develop drivers. Follow the specific device's official technology guidance. Answers may be uncertain; conflicting or incomplete results are preserved.
Primary reference: https://learn.microsoft.com/en-us/windows-hardware/drivers/gettingstarted/choosing-a-driver-model

Input boundary: explicit regular local files only (non-symlink/reparse-point leaf); bounded UTF-8 reads. Intended for trusted, static local input, not adversarial filesystem races.
JSON with duplicate literal keys is rejected.
