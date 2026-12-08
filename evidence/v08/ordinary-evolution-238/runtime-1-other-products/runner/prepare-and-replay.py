#!/usr/bin/env python3
"""Prepare exact f1 before/after trees and run the four native product journeys."""
import argparse
import io
import json
from pathlib import Path
import shutil
import subprocess
import tarfile

COMMIT = "f1f5592c365a072e3ba34bb1dac43e32e75aaa1a"
PRODUCT_PATHS = [
    "docs/demo",
    "docs/studies/plain-brief-photography",
    "docs/studies/morrow-press",
    "docs/studies/frame-studio",
    "docs/assets/fonts/manrope-latin.woff2",
]
parser = argparse.ArgumentParser()
parser.add_argument("--repo", default="/home/nvidia/ping/productive-ui")
parser.add_argument("--run", required=True)
parser.add_argument("--only", default="all", help="Comma-separated case IDs, e.g. after-morrow-320")
args = parser.parse_args()
repo = Path(args.repo)
evidence = repo / "evidence/v08/ordinary-evolution-238"
out = evidence / args.run
work = repo / ".artifacts/ordinary-evolution-238" / args.run
out.mkdir(parents=True, exist_ok=False)
work.mkdir(parents=True, exist_ok=False)
runner = Path(__file__).resolve().parent
shutil.copytree(runner, out / "runner")
shutil.copytree(evidence / "overlay", out / "source-overlay")
shutil.copyfile(evidence / "source.patch", out / "source.patch")
shutil.copytree(evidence / "inputs", out / "inputs")
(out / "run.json").write_text(json.dumps({
    "base_commit": COMMIT,
    "paths": PRODUCT_PATHS,
    "viewports": [{"width": 1440, "height": 900}, {"width": 320, "height": 740}],
    "only": args.only,
    "source": "exact git archive plus this run's source-overlay",
    "native_inputs": ["stillwork", "photography", "photography-owner", "morrow", "frame"],
}, ensure_ascii=False, indent=2) + "\n")
archive = subprocess.run(
    ["git", "archive", "--format=tar", COMMIT, *PRODUCT_PATHS],
    cwd=repo, check=True, capture_output=True
).stdout
before = work / "before"
before.mkdir()
with tarfile.open(fileobj=io.BytesIO(archive)) as source:
    source.extractall(before)
after = work / "after"
shutil.copytree(before, after)
for path in (out / "source-overlay").rglob("*"):
    if path.is_file():
        destination = after / path.relative_to(out / "source-overlay")
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(path, destination)
for app in [
    "docs/demo/demo.js",
    "docs/studies/plain-brief-photography/app.js",
    "docs/studies/morrow-press/app.js",
    "docs/studies/frame-studio/app.js",
]:
    subprocess.run(["node", "--check", str(after / app)], cwd=repo, check=True)
subprocess.run(["node", "--check", str(out / "runner/replay.mjs")], cwd=repo, check=True)
print(json.dumps({"run": str(out.relative_to(repo)), "status": "prepared"}, ensure_ascii=False), flush=True)
completed = subprocess.run([
    "node", str(out / "runner/replay.mjs"),
    str(repo), str(before / "docs"), str(after / "docs"), str(out), args.only
], cwd=repo)
raise SystemExit(completed.returncode)
