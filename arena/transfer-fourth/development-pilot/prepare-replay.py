#!/usr/bin/env python3
"""Prepare a fresh replay copy of the completed development pilot."""
import argparse
from pathlib import Path
import shutil

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("task", choices=["kitchen-batch", "room-ledger", "json-notes"])
parser.add_argument("--output", required=True, type=Path)
args = parser.parse_args()
source = Path(__file__).resolve().parent / "blind" / args.task
destination = args.output.resolve()
shutil.copytree(source, destination, ignore=lambda directory, names: ["review"] if Path(directory) == source else [])
review = destination / "review"
review.mkdir()
for item in (source / "review").iterdir():
    if item.is_file() and item.suffix in {".cjs", ".py", ".json", ".md", ".txt"}:
        shutil.copy2(item, review / item.name)
print(destination)
print("Run the documented commands with this directory as the working directory.")
print("Original source, inputs and judgments remain in the archive.")
