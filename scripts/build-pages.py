#!/usr/bin/env python3
"""Publish the readable site; keep original browser archives in the Git repository."""
from pathlib import Path
from urllib.parse import urlsplit, unquote, quote
import argparse
import json
import re
import shutil
import subprocess

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--destination", default=".artifacts/pages-site")
parser.add_argument("--revision", help="Git revision used in archive download links")
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
source = root / "docs"
destination = Path(args.destination)
if not destination.is_absolute():
    destination = root / destination
revision = args.revision or subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip()
if destination.exists():
    raise SystemExit(f"Destination already exists: {destination}")
destination.mkdir(parents=True)
archives = {p.resolve(): p for p in source.rglob("*.zip") if p.is_file()}
rewritten = []

def archive_url(value, origin):
    url = urlsplit(value)
    if url.scheme or url.netloc or not url.path.lower().endswith(".zip"):
        return value
    decoded = unquote(url.path)
    if decoded.startswith("/productive-ui/"):
        target = (source / decoded[len("/productive-ui/"):]).resolve()
    elif decoded.startswith("/"):
        target = (source / decoded.lstrip("/")).resolve()
    else:
        target = (origin.parent / decoded).resolve()
    if target not in archives:
        return value
    relative = target.relative_to(root).as_posix()
    rewritten.append({"page": str(origin.relative_to(root)), "original": value, "archive": relative})
    return f"https://github.com/susuky/productive-ui/blob/{revision}/{quote(relative)}?raw=true"

files = 0
published_bytes = 0
for origin in sorted(source.rglob("*")):
    if not origin.is_file() or origin.suffix.lower() == ".zip":
        continue
    target = destination / origin.relative_to(source)
    target.parent.mkdir(parents=True, exist_ok=True)
    if origin.suffix.lower() in {".html", ".md"}:
        content = origin.read_text()
        content = re.sub(r"""(?P<prefix>href\s*=\s*["'])(?P<url>[^"'\n]+)(?P<suffix>["'])""",
                         lambda m: m["prefix"] + archive_url(m["url"], origin) + m["suffix"], content)
        content = re.sub(r"""(?P<prefix>\]\()(?P<url>[^\s)]+)(?P<suffix>\))""",
                         lambda m: m["prefix"] + archive_url(m["url"], origin) + m["suffix"], content)
        target.write_text(content)
    else:
        shutil.copy2(origin, target)
    files += 1
    published_bytes += target.stat().st_size
report = {
    "revision": revision, "source": "docs", "files": files,
    "publishedBytes": published_bytes,
    "archiveFilesKeptInRepository": len(archives),
    "archiveBytesKeptInRepository": sum(p.stat().st_size for p in archives.values()),
    "rewrittenArchiveLinks": rewritten,
}
print(json.dumps(report, indent=2))
