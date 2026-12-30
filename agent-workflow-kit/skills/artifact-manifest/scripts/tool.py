import argparse, json, sys
from pathlib import Path
MAX_BYTES = 2 * 1024 * 1024

def read_input(path):
    p=Path(path)
    if not p.is_file() or p.is_symlink():
        raise ValueError("input must be a regular file, not a symlink")
    with p.open("rb") as f:
        data=f.read(MAX_BYTES+1)
    if len(data)>MAX_BYTES:
        raise ValueError("input exceeds 2 MiB")
    return data

def load_json(path):
    def uniq(pairs):
        result={}
        for key,value in pairs:
            if key in result: raise ValueError("duplicate JSON key")
            result[key]=value
        return result
    def reject(value):
        raise ValueError("nonfinite JSON number")
    return json.loads(read_input(path).decode("utf-8"), object_pairs_hook=uniq, parse_constant=reject)

def require(condition, message):
    if not condition: raise ValueError(message)

def main(argv=None):
    parser=argparse.ArgumentParser(description=DESCRIPTION)
    parser.add_argument("input", help="explicit input file")
    configure(parser)
    args=parser.parse_args(argv)
    try:
        output=run(args)
    except (ValueError, OSError, UnicodeError, RecursionError) as err:
        output={"ok":False, "error":str(err)}
    print(json.dumps(output, sort_keys=True, ensure_ascii=True, allow_nan=False))
    return 0 if output.get("ok") else 1


import hashlib, os, stat, re
DESCRIPTION="Create or verify explicit local artifact manifest"
def configure(parser):
    parser.add_argument("--root",required=True)
    parser.add_argument("--mode",choices=("create","verify"),required=True)
def run(args):
    doc=load_json(args.input)
    require(isinstance(doc,list) and 0<len(doc)<=1000,"manifest must contain 1–1000 entries")
    root=Path(args.root).resolve(strict=True)
    require(root.is_dir(),"root must be directory")
    require(os.name=="posix","strict descriptor-relative no-symlink mode requires POSIX")
    entries=[]
    seen=set()
    total=0
    for e in doc:
        require(isinstance(e,dict),"entry must be object")
        p=e.get("path")
        require(isinstance(p,str) and bool(p),"invalid path")
        require(not any(ch in p for ch in ("\\",":","*","?")) and all(c not in ("",".","..") for c in p.split("/")),"invalid relative path")
        require(p not in seen,"duplicate artifact path")
        seen.add(p)
        expected=e.get("sha256")
        if args.mode=="verify": require(isinstance(expected,str) and re.fullmatch("[0-9a-fA-F]{64}",expected) is not None,"invalid expected SHA-256")
        parts=p.split("/")
        fd=os.open(root,os.O_RDONLY|os.O_DIRECTORY|os.O_NOFOLLOW)
        try:
            for component in parts[:-1]:
                child=os.open(component,os.O_RDONLY|os.O_DIRECTORY|os.O_NOFOLLOW,dir_fd=fd)
                os.close(fd); fd=child
            filefd=os.open(parts[-1],os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK,dir_fd=fd)
            with os.fdopen(filefd,"rb") as f:
                info=os.fstat(f.fileno())
                require(stat.S_ISREG(info.st_mode),"artifact must be regular file")
                require(info.st_size<=64*1024*1024,"artifact exceeds 64 MiB")
                h=hashlib.sha256(); size=0
                while chunk:=f.read(65536):
                    size+=len(chunk); total+=len(chunk)
                    require(size<=64*1024*1024 and total<=256*1024*1024,"artifact byte budget exceeded")
                    h.update(chunk)
                after=os.fstat(f.fileno())
                require((info.st_size,info.st_mtime_ns,info.st_ctime_ns)==(after.st_size,after.st_mtime_ns,after.st_ctime_ns) and size==info.st_size,"artifact changed while reading")
        finally: os.close(fd)
        result={"path":p,"bytes":size,"sha256":h.hexdigest()}
        if args.mode=="verify": result["matches"]=h.hexdigest()==expected.lower()
        entries.append(result)
    return {"ok":all(e.get("matches",True) for e in entries),"entries":sorted(entries,key=lambda e:e["path"])}

if __name__=="__main__":
    raise SystemExit(main())
