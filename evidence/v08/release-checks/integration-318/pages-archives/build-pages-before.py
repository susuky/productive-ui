#!/usr/bin/env python3
"""Publish the readable site; keep original browser archives in the Git repository."""
from pathlib import Path
from urllib.parse import urlsplit, unquote, quote
import argparse
import json
import re
import shutil
import subprocess
from xml.etree import ElementTree as ET
from html.parser import HTMLParser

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
evidence_rewritten = []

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



def public_evidence_url(value, origin):
    url = urlsplit(value)
    if url.scheme or url.netloc or not url.path.startswith("../"):
        return value
    target = (origin.parent / unquote(url.path)).resolve()
    try:
        target.relative_to(root / "evidence")
    except ValueError:
        return value
    if not target.exists():
        return value
    relative = target.relative_to(root).as_posix()
    if url.path.endswith("/"):
        relative += "/"
    result = f"https://raw.githubusercontent.com/susuky/productive-ui/{revision}/{quote(relative)}"
    if url.query:
        result += "?" + url.query
    if url.fragment:
        result += "#" + url.fragment
    evidence_rewritten.append({"page": str(origin.relative_to(root)), "original": value, "published": result})
    return result

# Maintained product and study routes own the search entry points.
sitemap = ET.fromstring((source / "sitemap.xml").read_text())
indexable = set()
for loc in sitemap.iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc"):
    route = unquote(urlsplit(loc.text).path).removeprefix("/productive-ui/")
    page = source / route
    if not route.endswith(".html"):
        page = page / "index.html"
    indexable.add(page.resolve())
noindex_artifacts = []

class IndexingHead(HTMLParser):
    def __init__(self, content):
        super().__init__(convert_charrefs=False)
        self.lines = [0]
        for line in content.splitlines(keepends=True):
            self.lines.append(self.lines[-1] + len(line))
        self.head_end = self.html_end = self.doctype_end = None
        self.robots = []
        self.feed(content)

    def position(self):
        line, column = self.getpos()
        return self.lines[line - 1] + column

    def handle_starttag(self, tag, attrs):
        start = self.position()
        end = start + len(self.get_starttag_text())
        if tag == "head" and self.head_end is None:
            self.head_end = end
        if tag == "html" and self.html_end is None:
            self.html_end = end
        if tag == "meta" and (dict(attrs).get("name") or "").lower() in {"robots", "googlebot"}:
            self.robots.append((start, end))

    def handle_decl(self, decl):
        if decl.lower().startswith("doctype") and self.doctype_end is None:
            self.doctype_end = self.position() + len(decl) + 3

def apply_indexing_policy(content, origin):
    if origin.suffix.lower() != ".html" or origin.resolve() in indexable:
        return content
    parsed = IndexingHead(content)
    position = parsed.head_end or parsed.html_end or parsed.doctype_end or 0
    operations = [(start, end, "") for start, end in parsed.robots]
    operations.append((position, position, '\n<meta name="robots" content="noindex,follow">\n'))
    for start, end, value in sorted(operations, reverse=True):
        content = content[:start] + value + content[end:]
    noindex_artifacts.append(origin.relative_to(source).as_posix())
    return content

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
                         lambda m: m["prefix"] + public_evidence_url(archive_url(m["url"], origin), origin) + m["suffix"], content)
        content = re.sub(r"""(?P<prefix>\]\()(?P<url>[^\s)]+)(?P<suffix>\))""",
                         lambda m: m["prefix"] + public_evidence_url(archive_url(m["url"], origin), origin) + m["suffix"], content)
        # Inline comparison viewers use an evidence directory as a JS string.
        content = re.sub(r"""(?P<q>["'])(?P<url>(?:\.\./)+evidence/[^"'\r\n]*)(?P=q)""",
                         lambda m: m["q"] + public_evidence_url(m["url"], origin) + m["q"], content)
        content = apply_indexing_policy(content, origin)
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
    "rewrittenEvidenceLinks": evidence_rewritten,
    "indexablePages": sorted(p.relative_to(source).as_posix() for p in indexable),
    "noindexArtifactCount": len(noindex_artifacts),
}
print(json.dumps(report, indent=2))
