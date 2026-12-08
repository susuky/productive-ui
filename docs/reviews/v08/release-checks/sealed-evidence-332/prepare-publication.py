#!/usr/bin/env python3
"""Prepare the completed independent reviews for publication without altering verdicts."""
from pathlib import Path
import json
import shutil
import subprocess

root = Path(__file__).resolve().parents[5]
docs = root / "docs/reviews/v08/release-checks/sealed-evidence-332"
evidence = root / "evidence/v08/release-checks/sealed-evidence-332"
docs.mkdir(parents=True, exist_ok=True)
evidence.mkdir(parents=True, exist_ok=True)
release_base = "https://github.com/susuky/productive-ui/releases/download/evidence-322/"
external = {
    "evidence/v08/actual-cold-322/atlas-main-online-trace.zip": release_base + "atlas-main-online-trace.zip",
    "evidence/v08/actual-cold-322/kanso-main-online-trace.zip": release_base + "kanso-main-online-trace.zip",
}
selected = set()
omitted = []
for name in ("sole-skill-cold-317", "novice-product-cold-324"):
    for base in ("docs/reviews/v08", "evidence/v08"):
        for p in (root / base / name).rglob("*"):
            if not p.is_file():
                continue
            rel = p.relative_to(root).as_posix()
            if "__pycache__" in p.parts or p.suffix == ".pyc":
                omitted.append({"path": rel, "reason": "generated Python cache"})
                continue
            if "official-sources" in p.parts and p.name not in {
                "index.json", "entry-index.json", "reference-index.json"
            }:
                omitted.append({"path": rel, "reason": "downloaded third-party research input; original URL retained in public index"})
                continue
            selected.add(rel)
inventory = root / "docs/reviews/v08/actual-cold-322/ARTIFACT-INVENTORY.tsv"
for row in inventory.read_text().splitlines()[1:]:
    rel = row.split("\t")[0]
    if rel in external:
        omitted.append({"path": rel, "reason": "published as original public GitHub Release download", "url": external[rel]})
    else:
        selected.add(rel)
selected.add(inventory.relative_to(root).as_posix())
review_index = root / "docs/reviews/v08/actual-cold-322/EVIDENCE-INDEX.md"
original = review_index.read_text()
saved_original = docs / "source-before/EVIDENCE-INDEX-322.txt"
saved_original.parent.mkdir(parents=True, exist_ok=True)
if not saved_original.exists():
    saved_original.write_text(original)
modified = original
for rel, url in external.items():
    modified = modified.replace("../../../../" + rel, url)
review_index.write_text(modified)
public_trace_note = root / "docs/reviews/v08/actual-cold-322/ORIGINAL-TRACES.md"
public_trace_note.write_text("""# Original public browser traces

The two large public traces are available as original downloadable files:

| File | Bytes | Download |
|---|---:|---|
| atlas-main-online-trace.zip | 127,926,775 | [Original public trace](""" + external["evidence/v08/actual-cold-322/atlas-main-online-trace.zip"] + """) |
| kanso-main-online-trace.zip | 250,231,344 | [Original public trace](""" + external["evidence/v08/actual-cold-322/kanso-main-online-trace.zip"] + """) |

These are the files identified by the original artifact inventory. The Atlas public copy has its session-cookie values masked as recorded in the original review. The private originals remain private. The other original traces, complete native exports, inputs, media comparisons and first failures remain with the [evidence index](EVIDENCE-INDEX.md).

The sealed scores and product judgments are unchanged.
""")
selected.add(public_trace_note.relative_to(root).as_posix())
missing = [rel for rel in sorted(selected) if not (root / rel).is_file()]
if missing:
    raise SystemExit("Missing selected publication files: " + repr(missing))
too_large = [{"path": rel, "bytes": (root / rel).stat().st_size}
             for rel in sorted(selected) if (root / rel).stat().st_size >= 100 * 1024 * 1024]
if too_large:
    raise SystemExit("Additional oversized Git files require a download location: " + repr(too_large))
(evidence / "selected-files.json").write_text(json.dumps(sorted(selected), ensure_ascii=False, indent=2) + "\n")
(evidence / "publication-locations.json").write_text(json.dumps({
    "selectedCount": len(selected),
    "selectedBytes": sum((root / rel).stat().st_size for rel in selected),
    "externalDownloads": external,
    "omittedLocalInputs": omitted,
    "sealedVerdictsChanged": False,
}, ensure_ascii=False, indent=2) + "\n")
print(json.dumps({
    "selectedCount": len(selected),
    "selectedBytes": sum((root / rel).stat().st_size for rel in selected),
    "externalDownloads": len(external),
    "omittedLocalInputs": len(omitted),
}, ensure_ascii=False))
