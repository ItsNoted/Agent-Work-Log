#!/usr/bin/env python3
"""Append one reviewed event from stdin to a single-writer local JSON file."""
import argparse, datetime, json, os, re, sys, tempfile
from pathlib import Path

KINDS = {"running", "needs-review", "waiting", "verified", "stopped"}
LIMITS = {"project": 80, "title": 140, "summary": 400, "evidence": 400, "next": 220}
REQUIRED = {"id", "task", "kind", "at", "project", "title", "summary"}

def check(e):
    if not isinstance(e, dict) or not REQUIRED <= e.keys() or set(e)-REQUIRED-{"evidence","next"}:
        raise ValueError("Event fields are invalid.")
    if not all(isinstance(e[k], str) and re.fullmatch(r"[a-z0-9][a-z0-9-]{0,79}", e[k]) for k in ("id", "task")):
        raise ValueError("Invalid event or task ID.")
    if not isinstance(e["kind"],str) or e["kind"] not in KINDS or not isinstance(e["at"],str) or "T" not in e["at"] or not e["at"].endswith("Z"):
        raise ValueError("Use a documented status and a UTC timestamp ending in Z.")
    datetime.datetime.fromisoformat(e["at"].replace("Z", "+00:00"))
    for k,n in LIMITS.items():
        if k in e and (not isinstance(e[k],str) or not e[k].strip() or len(e[k])>n or any(ord(c)<32 for c in e[k])):
            raise ValueError("Invalid text field: "+k)
    if e["kind"]=="verified" and not e.get("evidence") or e["kind"]=="needs-review" and not e.get("next"):
        raise ValueError("Verified results need evidence; review requests need a next step.")

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("feed",type=Path)
    dst=p.parse_args().feed
    event=json.load(sys.stdin);check(event)
    if dst.is_symlink():raise ValueError("Refusing to replace a symlink.")
    data=json.loads(dst.read_text()) if dst.exists() else {"version":1,"events":[]}
    if not isinstance(data,dict) or set(data)!={"version","events"} or type(data["version"]) is not int or data["version"]!=1 or not isinstance(data["events"],list):
        raise ValueError("Expected a version 1 feed.")
    seen={}
    for old in data["events"]:
        check(old)
        if old["id"] in seen:raise ValueError("Existing log has duplicate event IDs.")
        seen[old["id"]]=old
    if event["id"] in seen:
        if seen[event["id"]]==event:
            print("Already recorded.");return
        raise ValueError("Event ID already exists with different data.")
    if len(seen)>=5000:raise ValueError("Feed is full; archive older events first.")
    data["events"].append(event)
    fd,tmp=tempfile.mkstemp(dir=dst.parent,prefix=".worklog-")
    try:
        with os.fdopen(fd,"w") as f:
            json.dump(data,f,ensure_ascii=False,indent=2);f.write("\n");f.flush();os.fsync(f.fileno())
        os.replace(tmp,dst)
    finally:
        if os.path.exists(tmp):os.unlink(tmp)
    print("Event recorded.")

if __name__=="__main__":
    try:main()
    except (ValueError,OSError) as e:raise SystemExit(str(e))

