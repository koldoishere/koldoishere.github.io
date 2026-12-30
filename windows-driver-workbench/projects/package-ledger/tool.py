"""Compare explicit local package files against user-supplied SHA-256 values."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import stat
MAX_FILE = 32 * 1024 * 1024
SAFE_NAME = re.compile(r'[A-Za-z0-9][A-Za-z0-9_. -]{0,127}\Z')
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

def hash_file(root, name):
    if (not SAFE_NAME.fullmatch(name) or name.endswith(('.', ' ')) or
        name.split('.')[0].rstrip(' ').upper() in {'CON','PRN','AUX','NUL','COM1','COM2','COM3','COM4','COM5','COM6','COM7','COM8','COM9','LPT1','LPT2','LPT3','LPT4','LPT5','LPT6','LPT7','LPT8','LPT9'}):
        raise ValueError("unsupported filename")
    path = root / name
    info = path.lstat()
    if not stat.S_ISREG(info.st_mode) or getattr(info, 'st_file_attributes', 0) & getattr(stat, 'FILE_ATTRIBUTE_REPARSE_POINT', 0):
        raise ValueError("not a regular file")
    if info.st_size > MAX_FILE:
        raise ValueError("file exceeds 32 MiB")
    h = hashlib.sha256()
    count = 0
    with path.open('rb') as f:
        while chunk := f.read(65536):
            count += len(chunk)
            if count > MAX_FILE:
                raise ValueError("file exceeds 32 MiB")
            h.update(chunk)
    return h.hexdigest()
def verify(root, manifest, files):
    if not isinstance(manifest, dict) or len(manifest) > 100:
        raise ValueError("manifest must be an object of at most 100 filename/hash pairs")
    if len(files) > 100 or len(files) != len({name.casefold() for name in files}):
        raise ValueError("provide at most 100 distinct filenames")
    if not all(isinstance(k, str) and SAFE_NAME.fullmatch(k) and isinstance(v, str) and re.fullmatch(r'[0-9a-fA-F]{64}', v) for k,v in manifest.items()):
        raise ValueError("invalid filename or SHA-256 in manifest")
    if len({name.casefold() for name in manifest}) != len(manifest):
        raise ValueError("case-insensitive duplicate filename in manifest")
    result = []
    for name in files:
        try:
            digest = hash_file(root, name)
        except (ValueError, OSError) as e:
            result.append({"file": name, "status": "unavailable", "reason": "unsupported or unreadable regular file"})
            continue
        expected = manifest.get(name)
        result.append({"file": name, "status": ("not_listed" if expected is None else "match" if digest == expected.lower() else "mismatch"), "sha256": digest})
    # Entries not explicitly passed are never opened.
    result.extend({"file": name, "status": "not_requested"} for name in manifest if name not in files)
    return result
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("root", type=Path)
    p.add_argument("manifest", type=Path)
    p.add_argument("files", nargs="+")
    a=p.parse_args()
    try:
        info = a.root.lstat()
        if not stat.S_ISDIR(info.st_mode) or getattr(info, "st_file_attributes", 0) & getattr(stat, "FILE_ATTRIBUTE_REPARSE_POINT", 0):
            raise ValueError("expected a regular directory")
        manifest = json.loads(read_bounded(a.manifest, 65536), object_pairs_hook=unique_object)
        results = verify(a.root, manifest, a.files)
    except (ValueError,OSError,RecursionError) as exc:
        p.error(str(exc))
    print(json.dumps(results, indent=2))
    raise SystemExit(0 if all(r['status']=="match" for r in results) else 1)
if __name__ == '__main__':
    main()
