#!/usr/bin/env python3
"""Publish the readable site; keep original browser archives in the Git repository."""
from pathlib import Path
from urllib.parse import urlsplit, unquote, quote
import argparse
import posixpath
from html import escape, unescape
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
# Only browser entry points supply runtime dependencies. Node controllers and
# archived JSON/log files are evidence, not browser programs.
all_files = sorted(p for p in source.rglob("*") if p.is_file())
file_set = set(all_files)
directories = {a for p in all_files for a in p.parents if a.is_relative_to(source)}
reviews = source / "reviews"
protected_files, protected_trees, runtime_files = set(), set(), set()
runtime_queue, scanned = [], set()
quoted_path = re.compile(
    r""""(?P<double>[^"\\]*(?:\\.[^"\\]*)*)"|'(?P<single>[^'\\]*(?:\\.[^'\\]*)*)'|\x60(?P<template>[^\x60\\]*(?:\\.[^\x60\\]*)*)\x60"""
)
def string_value(match):
    return next(value for value in match.groups() if value is not None)

css_path = re.compile(r"""url\(\s*(?P<q>["']?)(?P<url>[^"'()\r\n]+?)(?P=q)\s*\)""", re.I)
runtime_suffixes = {".js", ".mjs", ".css", ".json", ".webmanifest"}

def local_target(value, origin):
    # Membership lookup avoids stat() on prose, data URLs and long record bodies.
    try:
        url = urlsplit(value)
    except ValueError:
        return None
    if url.scheme or url.netloc or not url.path or len(url.path) > 2048:
        return None
    decoded = unquote(url.path)
    if decoded.startswith("/productive-ui/"):
        target = source / decoded[len("/productive-ui/"):]
    elif decoded.startswith("/"):
        target = source / decoded.lstrip("/")
    else:
        target = origin.parent / decoded
    return Path(posixpath.normpath(str(target)))

def runtime_reference(value, origin, document):
    # Template paths keep their concrete directory; no synthetic URL is generated.
    marker = "$" + "{"
    if marker in value:
        prefix = value.split(marker, 1)[0]
        value = prefix.rsplit("/", 1)[0] + "/" if "/" in prefix else ""
    for base in {origin, document}:
        target = local_target(value, base)
        if target in directories and target.is_relative_to(reviews):
            protected_trees.add(target)
        elif target in file_set:
            protected_files.add(target)
            if target.suffix.lower() in runtime_suffixes:
                runtime_queue.append((target, document))

def scan_runtime(content, origin, document):
    for match in quoted_path.finditer(content):
        value = string_value(match)
        if len(value) <= 300:
            runtime_reference(value, origin, document)
    for match in css_path.finditer(content):
        runtime_reference(match["url"], origin, document)

class BrowserRoots(HTMLParser):
    def __init__(self, origin):
        super().__init__(convert_charrefs=False)
        self.origin, self.mode = origin, None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "script":
            if a.get("src"):
                target = local_target(a["src"], self.origin)
                if target in file_set:
                    runtime_queue.append((target, self.origin))
                    # Application snapshots retain all local dynamic assets.
                    if self.origin.is_relative_to(reviews):
                        protected_trees.add(self.origin.parent)
            elif a.get("type", "").lower() in {
                "", "module", "text/javascript", "application/javascript", "importmap"
            }:
                self.mode = "script"
        elif tag == "style":
            self.mode = "style"
        elif tag == "link" and (
            set(a.get("rel", "").split()) & {"stylesheet", "manifest", "modulepreload"}
            or a.get("as") in {"script", "style"}
        ):
            runtime_reference(a.get("href", ""), self.origin, self.origin)
        for name, value in attrs:
            if value and (name == "style" or name.startswith("on")):
                scan_runtime(value, self.origin, self.origin)

    def handle_endtag(self, tag):
        if tag == self.mode:
            self.mode = None

    def handle_data(self, data):
        if self.mode:
            scan_runtime(data, self.origin, self.origin)

for origin in all_files:
    if origin.is_relative_to(reviews):
        parts = origin.relative_to(reviews).parts
        for i, part in enumerate(parts[:-1]):
            if "source" in part or part in {"site", "app"}:
                protected_trees.add(reviews.joinpath(*parts[:i + 1]))
                break
    if origin.suffix.lower() == ".html":
        BrowserRoots(origin).feed(origin.read_text())

while runtime_queue:
    origin, document = runtime_queue.pop()
    if (origin, document) in scanned:
        continue
    scanned.add((origin, document))
    runtime_files.add(origin)
    scan_runtime(origin.read_text(), origin, document)

raster = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif"}
records = {".json", ".jsonl", ".ndjson", ".log", ".txt", ".patch", ".py", ".pyc", ".mjs", ".ts", ".tsx"}
archives, retained_runtime = {}, []
for origin in all_files:
    suffix = origin.suffix.lower()
    candidate = origin.is_relative_to(reviews) and (
        suffix in raster or suffix in records
    )
    retained = origin in protected_files or bool(protected_trees.intersection(origin.parents))
    historical_preview = suffix in raster and (
        origin.is_relative_to(source / "arena/images")
        or origin.is_relative_to(source / "cases/products")
    )
    source_map = origin.name.endswith((".js.map", ".mjs.map", ".css.map"))
    if source_map or suffix == ".zip" or historical_preview or (candidate and not retained):
        archives[origin] = origin
    elif candidate:
        retained_runtime.append(origin)

# The AudioMass submissions include the same upstream samples and manual.
# Keep one local media directory on Pages. A different set stays with its run.
audio_prefixes, audio_targets = {}, {}
audio_media = {}
shared_audio = source / "arena/shared/audiomass"
for folder in sorted(source.glob("arena/candidates/audio-regions-*/upstream/src")):
    media = {p.relative_to(folder): p.read_bytes()
             for pattern in ("piano-sample.mp3", "test.mp3", "mp3/multi/*.mp3", "about/*")
             for p in folder.glob(pattern) if p.is_file()}
    if not media or (audio_media and media != audio_media):
        continue
    audio_prefixes[folder] = posixpath.relpath(shared_audio, folder) + "/"
    for name in media:
        audio_targets[folder / name] = None if audio_media else shared_audio / name
    audio_media = media

rewritten = []
evidence_rewritten = []

def archive_url(value, origin):
    target = local_target(value, origin)
    if target not in archives:
        return value
    url = urlsplit(value)
    relative = target.relative_to(root).as_posix()
    rewritten.append({"page": str(origin.relative_to(root)), "original": value, "archive": relative})
    result = f"https://raw.githubusercontent.com/susuky/productive-ui/{revision}/{quote(relative)}"
    if url.query:
        result += "?" + url.query
    if url.fragment:
        result += "#" + url.fragment
    return result


def public_evidence_url(value, origin, navigation=False):
    url = urlsplit(value)
    if url.scheme or url.netloc or not url.path.startswith("../"):
        return value
    target = local_target(value, origin)
    if target is None:
        return value
    try:
        target.relative_to(root / "evidence")
    except ValueError:
        return value
    if not target.exists():
        return value
    relative = target.relative_to(root).as_posix()
    if url.path.endswith("/"):
        relative += "/"
    host = "https://github.com/susuky/productive-ui/tree" if navigation and target.is_dir() else "https://raw.githubusercontent.com/susuky/productive-ui"
    result = f"{host}/{revision}/{quote(relative)}"
    if url.query:
        result += "?" + url.query
    if url.fragment:
        result += "#" + url.fragment
    evidence_rewritten.append({"page": str(origin.relative_to(root)), "original": value, "published": result})
    return result

def published_url(value, origin, navigation=False):
    if origin.name == "about.html" and origin.parent in audio_prefixes:
        if value.startswith("/about/"):
            return audio_prefixes[origin.parent] + value[1:]
        if value == "/ico.ico":
            return "ico.png"
    return public_evidence_url(archive_url(value, origin), origin, navigation)

def rewrite_css(content, origin):
    content = css_path.sub(
        lambda m: m[0].replace(m["url"], published_url(m["url"], origin), 1), content
    )
    return re.sub(r"(/\*[#@]\s*sourceMappingURL=)([^\s*]+)(\s*\*/)",
                  lambda m: m[1] + published_url(m[2], origin) + m[3], content)

def rewrite_script(content, origin):
    # Live Arena previews share an origin. Scope the entrants' storage keys to
    # their own published run, leaving every submitted source file intact.
    candidates = source / "arena" / "candidates"
    if origin.is_relative_to(candidates):
        run = origin.relative_to(candidates).parts[0]
        audio = candidates / run / "upstream/src"
        if audio in audio_prefixes:
            base = audio_prefixes[audio]
            if origin == audio / "dist/wavesurfer.js":
                # Change only the request URL. The editor keys saved regions
                # and exported JSON by the original sample filename.
                content = content.replace("return this.loadBuffer(url);",
                    'return this.loadBuffer(url === "piano-sample.mp3" || url === "test.mp3"'
                    f' ? "{base}" + url : url);')
            elif origin == audio / "multitrack.js":
                for value in ("mp3/multi/", "test.mp3"):
                    content = content.replace("'" + value + "'", "'" + base + value + "'")
            elif origin == audio / "ui.js":
                content = content.replace("'/about.html'", "'about.html'")
        prefix = json.dumps("arena:" + run + ":")
        content = re.sub(r"\b(?:local|session)Storage\.(?:getItem|setItem|removeItem)\s*\(",
                         lambda match: match[0] + prefix + " + ", content)
        # AudioMass reads and writes this preference through Storage properties.
        content = re.sub(r"\b((?:local|session)Storage)\.pk_snapzc\b",
                         lambda match: match[1] + "[" + json.dumps("arena:" + run + ":pk_snapzc") + "]", content)
        content = re.sub(r"\bindexedDB\.(?:open|deleteDatabase)\s*\(",
                         lambda match: match[0] + prefix + " + ", content)
        content = re.sub(r"\bcaches\.(?:open|delete|has)\s*\(",
                         lambda match: match[0] + prefix + " + ", content)
        # A worker's cleanup enumerates its own cache names, then uses its
        # original version comparison and delete calls.
        content = re.sub(r"\bcaches\.keys\s*\(\s*\)",
                         lambda match: match[0] + ".then(names => names.filter(name => name.startsWith(" +
                         prefix + ")).map(name => name.slice(" + str(len("arena:" + run + ":")) + ")))", content)

    # Consume complete string tokens, then only rewrite a bounded URL. This leaves
    # embedded base64 and long drafts intact and does not miss the following token.
    def replace(match):
        value = string_value(match)
        if len(value) > 2048:
            return match[0]
        # These initial-preview URLs are consumed by arena/index.html.
        base = source / "arena/data.js" if origin == source / "arena/v08/batch-data.js" and value.startswith("images/") else origin
        return match[0][0] + published_url(value, base) + match[0][-1]
    content = quoted_path.sub(replace, content)
    return re.sub(r"(?m)(^[ \t]*//[#@][ \t]*sourceMappingURL=)([^\s]+)",
                  lambda m: m[1] + published_url(m[2], origin), content)


def rewrite_srcset(value, origin):
    edits, i = [], 0
    while i < len(value):
        while i < len(value) and (value[i].isspace() or value[i] == ","):
            i += 1
        start = i
        data = value[i:i + 5].lower() == "data:"
        while i < len(value) and not value[i].isspace() and (data or value[i] != ","):
            i += 1
        if start < i:
            edits.append((start, i, published_url(value[start:i], origin)))
        while i < len(value) and value[i] != ",":
            i += 1
    for start, end, replacement in reversed(edits):
        value = value[:start] + replacement + value[end:]
    return value

attribute = re.compile(
    r"""(?P<name>[^\s=/>]+)\s*=\s*(?:"(?P<double>[^"]*)"|'(?P<single>[^']*)'|(?P<bare>[^\s>]+))"""
)

def rewrite_tag(raw, tag, origin):
    def replace(match):
        name = match["name"].lower()
        key = next(k for k in ("double", "single", "bare") if match[k] is not None)
        value = unescape(match[key])
        if name in {"srcset", "imagesrcset", "data-srcset"}:
            updated = rewrite_srcset(value, origin)
        elif name == "style":
            updated = rewrite_css(value, origin)
        elif name in {"href", "src", "poster", "background", "xlink:href"} or name.startswith("data-") or (tag == "object" and name == "data") or (tag == "meta" and name == "content"):
            updated = published_url(value, origin, navigation=name == "href" and tag in {"a", "area"})
        else:
            return match[0]
        if updated == value:
            return match[0]
        start, end = match.span(key)
        start -= match.start()
        end -= match.start()
        return match[0][:start] + escape(updated, quote=True) + match[0][end:]
    return attribute.sub(replace, raw)

class PublishedHTML(HTMLParser):
    def __init__(self, content, origin):
        super().__init__(convert_charrefs=False)
        self.content, self.origin, self.edits, self.mode = content, origin, [], None
        self.lines = [0]
        for line in content.splitlines(keepends=True):
            self.lines.append(self.lines[-1] + len(line))
        self.feed(content)

    def position(self):
        line, column = self.getpos()
        return self.lines[line - 1] + column

    def handle_starttag(self, tag, attrs):
        raw = self.get_starttag_text()
        updated = rewrite_tag(raw, tag, self.origin)
        if updated != raw:
            start = self.position()
            self.edits.append((start, start + len(raw), updated))
        if tag in {"script", "style"}:
            a = dict(attrs)
            if tag == "style" or (not a.get("src") and a.get("type", "").lower() in {"", "module", "text/javascript", "application/javascript", "importmap"}):
                self.mode = tag

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        self.mode = None

    def handle_endtag(self, tag):
        if tag == self.mode:
            self.mode = None

    def handle_data(self, data):
        if self.mode:
            updated = (rewrite_script if self.mode == "script" else rewrite_css)(data, self.origin)
            if updated != data:
                start = self.position()
                self.edits.append((start, start + len(data), updated))

    def result(self):
        content = self.content
        for start, end, updated in sorted(self.edits, reverse=True):
            content = content[:start] + updated + content[end:]
        return content

def rewrite_markdown(content, origin):
    # Only destinations change; long prose, code blocks and native JSON stay intact.
    parts = re.split(r"(?m)(^\x60\x60\x60[^\n]*\n[\s\S]*?^\x60\x60\x60[^\n]*$|^~~~[^\n]*\n[\s\S]*?^~~~[^\n]*$)", content)
    for i in range(0, len(parts), 2):
        text = re.sub(
            r"""(?P<prefix>\]\(\s*<?)(?P<url>[^\s)>]+)""",
            lambda m: m["prefix"] + published_url(m["url"], origin, navigation=True), parts[i]
        )
        text = re.sub(
            r"""(?m)^(?P<prefix> {0,3}\[[^\]\n]+\]:\s*<?)(?P<url>[^\s>]+)""",
            lambda m: m["prefix"] + published_url(m["url"], origin, navigation=True), text
        )
        parts[i] = PublishedHTML(text, origin).result()
    return "".join(parts)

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

def scope_preview_storage_events(content, origin):
    candidates = source / "arena" / "candidates"
    if not origin.is_relative_to(candidates):
        return content
    run = origin.relative_to(candidates).parts[0]
    prefix = json.dumps("arena:" + run + ":")
    # Native storage events carry the published key. Restore the submitted
    # application's key before its existing handlers receive the event.
    bridge = """<script>
(() => {
  const prefix = %s;
  window.addEventListener('storage', event => {
    if (!event.isTrusted || event.key === null) return;
    if (!event.key.startsWith(prefix)) {
      event.stopImmediatePropagation();
      return;
    }
    Object.defineProperty(event, 'key', {value: event.key.slice(prefix.length), configurable: true});
  }, true);
})();
</script>""" % prefix
    parsed = IndexingHead(content)
    position = parsed.head_end or parsed.html_end or parsed.doctype_end or 0
    return content[:position] + bridge + content[position:]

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
for origin in all_files:
    published = audio_targets.get(origin, origin)
    if origin in archives or published is None:
        continue
    target = destination / published.relative_to(source)
    target.parent.mkdir(parents=True, exist_ok=True)
    suffix = origin.suffix.lower()
    if suffix in {".html", ".md"}:
        content = origin.read_text()
        content = PublishedHTML(content, origin).result() if suffix == ".html" else rewrite_markdown(content, origin)
        if suffix == ".html":
            content = scope_preview_storage_events(content, origin)
        content = apply_indexing_policy(content, origin)
        target.write_text(content)
    elif origin.parent == source / "arena/runs" and suffix == ".json":
        # Arena record image paths are relative to the Arena page, not runs/.
        record = json.loads(origin.read_text())
        for field in ("screenshots", "activeScreenshots"):
            for name, value in record.get(field, {}).items():
                record[field][name] = archive_url(value, source / "arena/data.js")
        target.write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n")
    elif origin in runtime_files and suffix in {".js", ".mjs", ".css"}:
        content = origin.read_text()
        target.write_text((rewrite_css if suffix == ".css" else rewrite_script)(content, origin))
    else:
        shutil.copy2(origin, target)
    files += 1
    published_bytes += target.stat().st_size
report = {
    "revision": revision, "source": "docs", "files": files,
    "publishedBytes": published_bytes,
    "archiveFilesKeptInRepository": len(archives),
    "archiveBytesKeptInRepository": sum(p.stat().st_size for p in archives.values()),
    "retainedRuntimeArchiveFiles": len(retained_runtime),
    "retainedRuntimeArchiveBytes": sum(p.stat().st_size for p in retained_runtime),
    "browserRuntimeFiles": sorted(p.relative_to(source).as_posix() for p in runtime_files),
    "archivePaths": sorted(p.relative_to(source).as_posix() for p in archives),
    "rewrittenArchiveLinks": rewritten,
    "rewrittenEvidenceLinks": evidence_rewritten,
    "indexablePages": sorted(p.relative_to(source).as_posix() for p in indexable),
    "noindexArtifactCount": len(noindex_artifacts),
}
print(json.dumps(report, indent=2))
