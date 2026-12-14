#!/usr/bin/env python3
"""Prepare the twelve original Share observations without copying product assets."""
from pathlib import Path
import argparse
import json
import os
import shutil

HERE = Path(__file__).resolve().parent
STUDY = HERE.parents[1]
ROOT = STUDY.parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--output", required=True, type=Path)
args = parser.parse_args()
dest = args.output.resolve()
if dest.exists():
    parser.error("Choose a new output directory.")
mapping = json.loads((STUDY / "identity-reveal.json").read_text())
products = [row for row in mapping if row["task"] == "graph-notes"]
assert len(products) == 12
dest.mkdir(parents=True)
base = dest / "products"
base.mkdir()
for row in products:
    original = STUDY / "firsts" / row["id"] / "site"
    assert (original / "index.html").is_file()
    (base / row["alias"]).symlink_to(os.path.relpath(original, base), target_is_directory=True)
judge = base / "judging"
judge.mkdir()
for name in ("browser.cjs", "graph-review.dot"):
    shutil.copy2(STUDY / "judging/graph-notes" / name, judge / name)
text = (HERE / "replay.cjs").read_text()
old_root = "const root=path.resolve(__dirname,'../../../../..');"
old_base = "const base=path.resolve(__dirname,'../../blind/graph-notes');"
assert old_root in text and old_base in text
text = text.replace(old_root, "const root=path.resolve(__dirname," + json.dumps(os.path.relpath(ROOT, dest)) + ");", 1)
text = text.replace(old_base, "const base=path.join(__dirname,'products');", 1)
(dest / "replay.cjs").write_text(text)
record = dict(recordedReplay=str((HERE / "replay.cjs").relative_to(ROOT)),
    productMethod="Relative links to immutable preserved first submissions.",
    scriptChanges="Only the checkout root and product-directory bindings.",
    products=[dict(alias=r["alias"], source="firsts/" + r["id"] + "/site") for r in products],
    command="node replay.cjs fresh-share")
(dest / "preparation.json").write_text(json.dumps(record, indent=2) + "\n")
print(json.dumps(dict(output=str(dest), products=len(products), command=record["command"])))
