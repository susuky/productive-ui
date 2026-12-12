#!/usr/bin/env python3
"""Copy the preserved first submissions and a review into a writable replay directory."""
from pathlib import Path
import argparse
import json
import shutil

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("task", choices=["dilution-desk", "ceramic-shelves", "markdown-workbench"])
parser.add_argument("--output", required=True)
args = parser.parse_args()
study = Path(__file__).resolve().parent
repo = study.parents[1]
output = Path(args.output).resolve()
if output.exists():
    parser.error("Choose a new output directory so previous observations stay intact.")
mapping = json.loads((study / "identity-reveal.json").read_text())
rows = [row for row in mapping if row["task"] == args.task]
if not rows:
    parser.error("No published observations for this task.")
review = study / "reviews" / args.task
shutil.copytree(review, output)
shutil.copytree(study / args.task, output / "original")
for row in rows:
    source = repo / "docs" / "arena" / "candidates" / ("transfer-" + row["id"])
    shutil.copytree(source, output / row["alias"])
print(output)
for replay in sorted(output.glob("review/group-*/replay.sh")):
    print("bash " + str(replay))
