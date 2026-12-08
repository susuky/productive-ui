#!/usr/bin/env python3
"""Refresh only the five current Bookshop files in a new portable candidate."""
from pathlib import Path
import argparse
import copy
import json
import zipfile

ROOT = Path(__file__).resolve().parents[4]
SOURCE = ROOT / "docs/studies/plain-brief-bookshop/refinement-18"
ORIGINAL = ROOT / "docs/studies/plain-brief-bookshop/packages/bookshop-refinement-18-offline.zip"
NAMES = [
    "ASSETS.md", "FONT-LICENSE.txt", "LICENSE.txt", "README.txt", "app.js",
    "catalog.js", "display.woff2", "evolution.css", "index.html",
    "owner-config.js", "refinement.css", "styles.css", "sw.js",
]
CHANGED = ["app.js", "evolution.css", "index.html", "owner-config.js", "sw.js"]

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--output", required=True, help="A new candidate ZIP, relative to the repository or absolute")
parser.add_argument("--report", required=True, help="A new direct-byte comparison report")
args = parser.parse_args()
output = Path(args.output)
report_path = Path(args.report)
if not output.is_absolute():
    output = ROOT / output
if not report_path.is_absolute():
    report_path = ROOT / report_path
assert output.resolve() != ORIGINAL.resolve(), "Keep the original ZIP until candidate review."
assert not output.exists() and not report_path.exists(), "Use unused candidate/report paths."

expected = {name: (SOURCE / name).read_bytes() for name in CHANGED}
expected["index.html"] = expected["index.html"].replace(b"../refinement-3/", b"./")
worker = expected["sw.js"]
assert worker.count(b"bookshop-refinement-18-v233") == 1
expected["sw.js"] = worker.replace(b"../refinement-3/", b"./").replace(
    b"bookshop-refinement-18-v233", b"bookshop-refinement-18-portable-v233"
)
transforms = {
    "index.html": "../refinement-3/ -> ./",
    "sw.js": "../refinement-3/ -> ./; bookshop-refinement-18-v233 -> bookshop-refinement-18-portable-v233",
}
output.parent.mkdir(parents=True, exist_ok=True)
report_path.parent.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(ORIGINAL) as old:
    original_order = old.namelist()
    assert len(original_order) == len(NAMES) and set(original_order) == set(NAMES), original_order
    originals = {name: old.read(name) for name in NAMES}
    with zipfile.ZipFile(output, "x") as candidate:
        candidate.comment = old.comment
        for info in old.infolist():
            candidate.writestr(copy.copy(info), expected.get(info.filename, originals[info.filename]))

entries = []
with zipfile.ZipFile(output) as candidate:
    assert candidate.namelist() == original_order
    for name in original_order:
        actual = candidate.read(name)
        target = expected[name] if name in CHANGED else originals[name]
        assert actual == target, name
        entries.append({
            "file": name, "bytes": len(actual), "directBytesEqual": True,
            "source": str((SOURCE / name).relative_to(ROOT)) if name in CHANGED else str(ORIGINAL.relative_to(ROOT)) + "!" + name,
            "transform": transforms.get(name, "none"),
            "originalEntryRetained": name not in CHANGED,
        })
    assert b"../refinement-3/" not in candidate.read("index.html")
    assert b"../refinement-3/" not in candidate.read("sw.js")
result = {
    "original": str(ORIGINAL.relative_to(ROOT)), "candidate": str(output),
    "updatedSourceFiles": CHANGED, "retainedOriginalEntries": 8,
    "entryCount": len(entries), "entries": entries,
}
report_path.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
print(json.dumps({"candidate": str(output), "report": str(report_path), "entries": len(entries), "updated": 5, "retained": 8}))
