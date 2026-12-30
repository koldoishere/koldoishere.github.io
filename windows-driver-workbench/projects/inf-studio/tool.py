"""Educational INF text outline; does not verify driver installability."""
import argparse
import json
import re
from pathlib import Path
import stat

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

def strip_comment(line):
    quoted = False
    for i, character in enumerate(line):
        if character == '"':
            quoted = not quoted
        elif character == ";" and not quoted:
            return line[:i]
    return line

def analyze(source):
    sections = {}
    warnings = []
    refs = []
    active = None
    def warn(line, message):
        warnings.append({"line": line, "message": message})
    for n, original in enumerate(source.splitlines(), 1):
        # Limited comment handling: only semicolons outside double quotes.
        line = strip_comment(original).strip()
        if not line:
            continue
        if line.startswith('['):
            if not re.fullmatch(r'\[[^\[\]]+\]', line):
                warn(n, "Malformed section header")
                active = None
                continue
            name = line[1:-1].strip()
            if not name:
                warn(n, "Empty section header")
                active = None
                continue
            active = name.casefold()
            if active in sections:
                warn(n, "Repeated section header: review merged entries")
                sections[active]["headers"].append(n)
            else:
                sections[active] = {"name": name, "headers": [n], "entries": 0}
            continue
        if active is None:
            warn(n, "Content outside a section")
            continue
        sections[active]["entries"] += 1
        if '=' in line:
            k, value = map(str.strip, line.split('=', 1))
            if not k:
                warn(n, "Empty key")
            if k.casefold() == "copyfiles":
                for item in value.split(','):
                    candidate = item.strip()
                    if re.fullmatch(r'[\w.-]+', candidate):
                        refs.append((candidate.casefold(), n))
    if 'version' not in sections:
        warn(0, "No [Version] section found")
    for target, n in refs:
        if target not in sections:
            warn(n, "CopyFiles section reference not found (literal subset)")
    return {"sections": list(sections.values()), "warnings": warnings}

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("input", type=Path)
    args = p.parse_args()
    try:
        raw = read_bounded(args.input, 1024 * 1024)
    except (OSError, ValueError) as exc:
        p.error(str(exc))
    print(json.dumps(analyze(raw), indent=2))

if __name__ == '__main__':
    main()
