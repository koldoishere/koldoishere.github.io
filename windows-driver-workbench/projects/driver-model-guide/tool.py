"""A small, conservative driver-model discussion guide for design reviews."""
import argparse, json
from pathlib import Path
import stat
URL = 'https://learn.microsoft.com/en-us/windows-hardware/drivers/gettingstarted/choosing-a-driver-model'
QUESTIONS = {
 "existing_class": "Does Microsoft document a class-specific technology or model for the device?",
 "umdf_supported": "Have official documents confirmed UMDF supports the needed device and capabilities?",
 "kernel_only": "Do official documents require kernel mode for this use case?"
}
VALUES = {'yes','no','unknown'}
def read_bounded(path, limit, encoding="utf-8-sig"):
    info = path.lstat()
    if not stat.S_ISREG(info.st_mode) or getattr(info, "st_file_attributes", 0) & getattr(stat, "FILE_ATTRIBUTE_REPARSE_POINT", 0):
        raise ValueError("expected a regular, non-symlink file")
    if info.st_size > limit:
        raise ValueError(f"input exceeds {limit} bytes")
    with path.open("rb") as f:
        raw = f.read(limit + 1)
    if len(raw) > limit:
        raise ValueError(f"input exceeds {limit} bytes")
    return raw.decode(encoding)

def unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError("duplicate JSON key")
        result[key] = value
    return result

def guide(answers):
    if not isinstance(answers,dict) or set(answers)!=set(QUESTIONS) or any(not isinstance(v,str) or v not in VALUES for v in answers.values()):
        raise ValueError("provide yes/no/unknown for each documented question")
    a=answers
    if a['existing_class']=='yes':
        outcome='Start with the documented class-specific model'
        reason='Driver technologies have their own model guidance; this general guide cannot replace it.'
    elif a['existing_class']=='unknown':
        outcome='Research the device technology first'
        reason='The class model has not been established.'
    elif a['umdf_supported']=='yes' and a['kernel_only']=='no':
        outcome='Consider UMDF'
        reason='Documented support and no known kernel-only requirement favor a user-mode framework candidate.'
    elif a['kernel_only']=='yes' and a['umdf_supported']=='no':
        outcome='Review KMDF suitability'
        reason='Documented kernel-mode requirements merit reviewing the framework for this device class.'
    else:
        outcome='Insufficient or conflicting evidence'
        reason='Resolve the documented capabilities and mode requirements before selecting a model.'
    return {'discussion':outcome,'reason':reason,'reference':URL,'status':'educational, not approval'}
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--answers',type=Path,help='JSON answer file; otherwise interactive')
    a=p.parse_args()
    try:
        if a.answers:
            answers=json.loads(read_bounded(a.answers,4096), object_pairs_hook=unique_object)
        else:
            answers={}
            for key, question in QUESTIONS.items():
                answers[key]=input(question+' [yes/no/unknown]: ').strip().lower()
        print(json.dumps(guide(answers),indent=2))
    except (ValueError,OSError,EOFError,RecursionError) as exc:
        p.error(str(exc))
if __name__=='__main__':
    main()
