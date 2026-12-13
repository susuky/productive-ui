"""Reuse unchanged upstream browser libraries in the published sixth-study previews.

Original first submissions remain complete. This step only copies live preview
assets to a shared URL and updates the HTML script references that used them.
"""
import os
import re
import shutil
from pathlib import Path
from urllib.parse import urlsplit

VENDOR_FILES = ("viz-global.js", "lz-string.min.js", "svg-pan-zoom.min.js", "hammer.min.js")

def files(folder):
    return {str(p.relative_to(folder)): p for p in folder.rglob("*") if p.is_file()}

def share_runtime(site, canonical, shared):
    site, canonical, shared = map(lambda p: Path(p).resolve(), (site, canonical, shared))
    shared.mkdir(parents=True, exist_ok=True)
    if not (shared / "LICENSE-GraphvizOnline.txt").exists():
        shutil.copy2(canonical / "LICENSE", shared / "LICENSE-GraphvizOnline.txt")
    if not (shared / "third-party").exists():
        shutil.copytree(canonical / "third-party", shared / "third-party")
    reused = {}
    groups = []
    originals = files(canonical / "ace")
    for directory in sorted(site.rglob("ace")):
        if not directory.is_dir():
            continue
        local = files(directory)
        if local.keys() != originals.keys() or any(local[n].read_bytes() != originals[n].read_bytes() for n in local):
            continue
        target = shared / "ace"
        if not target.exists():
            shutil.copytree(canonical / "ace", target)
        for name, source in local.items():
            reused[source.resolve()] = target / name
        groups.append(directory)
    singles = []
    for name in VENDOR_FILES:
        original = canonical / name
        if not original.is_file():
            continue
        for source in sorted(site.rglob(name)):
            if source.is_file() and source.read_bytes() == original.read_bytes():
                target = shared / name
                if not target.exists():
                    shutil.copy2(original, target)
                reused[source.resolve()] = target
                singles.append(source)
    changes = []
    # The supplied editor discovers Ace's dynamic module base from ace.js's URL.
    # Module names such as ace/mode/dot are kept intact.
    attribute = re.compile(r'(?P<head>\bsrc\s*=\s*)(?P<quote>["\'])(?P<url>[^"\']+)(?P=quote)', re.I)
    for page in sorted(site.rglob("*.html")):
        old = page.read_text()
        def update(match):
            url = urlsplit(match["url"])
            if url.scheme or url.netloc or url.path.startswith("/"):
                return match[0]
            local = (page.parent / url.path).resolve()
            if local not in reused:
                return match[0]
            relative = os.path.relpath(reused[local], page.parent).replace(os.sep, "/")
            if url.query:
                relative += "?" + url.query
            if url.fragment:
                relative += "#" + url.fragment
            changes.append({"page": str(page.relative_to(site)), "from": match["url"], "to": relative})
            return match["head"] + match["quote"] + relative + match["quote"]
        new = attribute.sub(update, old)
        if new != old:
            page.write_text(new)
    removed = []
    for directory in groups:
        removed.extend({"path": str(f.relative_to(site)), "bytes": f.stat().st_size} for f in files(directory).values())
        shutil.rmtree(directory)
    for source in singles:
        if source.exists():
            removed.append({"path": str(source.relative_to(site)), "bytes": source.stat().st_size})
            source.unlink()
    return {"sharedDirectory": str(shared), "rewrittenReferences": changes,
            "removedLiveCopies": len(removed), "removedLiveBytes": sum(r["bytes"] for r in removed),
            "firstSubmission": "Unchanged; complete runtime, original sources and licenses remain in firsts/."}
