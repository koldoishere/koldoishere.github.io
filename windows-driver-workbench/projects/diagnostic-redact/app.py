from common import *
import re
def analyze(text):
    bounded_text(text)
    # Ambiguous path and identity fields are intentionally removed to end of line;
    # truncating at a guessed width or separator could disclose the remaining value.
    rules=[
       ("PATH",r"(?i)(?:[A-Z]:[\\/]|\\\\)[^\r\n]*"),
       ("EMAIL",r"(?i)(?<![A-Z0-9._%+-])[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b"),
       ("UUID",r"(?i)\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b"),
       ("POINTER",r"(?i)\b(?:0x[0-9a-f]{8,}|[0-9a-f]{8}`[0-9a-f]{8})\b"),
       ("USER",r"(?i)\b(?:username|user|account)[ \t]*[:=][^\r\n]*"),
    ]
    counts={}
    for name, pattern in rules:
        text,n=re.subn(pattern,"[REDACTED_"+name+"]",text); counts[name]=n
    return {"warning":"Best-effort limited patterns only. Manually review before sharing; unrecognized sensitive data may remain.","counts":counts,"text":text}
if __name__=="__main__": main(analyze)
