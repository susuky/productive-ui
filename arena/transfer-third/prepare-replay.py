#!/usr/bin/env python3
"""Prepare one task's anonymized products and saved observations for local replay."""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
import tarfile

REVIEW_REVISION = "805f1c487506a0766f51c0a46e928c739f74dec0"

public = Path(__file__).resolve().parent
protocol = json.loads((public / "protocol.json").read_text())


def portable_review_scripts(review):
    """Adapt recorded machine paths only in a fresh replay copy."""
    replacements = {
        "require('/home/nvidia/ping/productive-ui/node_modules/playwright')": "require('playwright')",
        "executablePath:process.env.CHROMIUM || path.join(require('node:os').homedir(),'.cache/ms-playwright/chromium-1255/chrome-linux64/chrome')": "executablePath:process.env.CHROMIUM || undefined",
        "executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'": "executablePath:process.env.CHROMIUM_PATH||undefined",
    }
    adapted = []
    for script in sorted(review.rglob("*.cjs")):
        original = script.read_text()
        updated = original
        for before, after in replacements.items():
            updated = updated.replace(before, after)
        if updated != original:
            script.write_text(updated)
            adapted.append(str(script.relative_to(review)))
    return adapted


def prepare_fresh_outputs(task, review):
    """Keep kitchen group 3's saved run separate from a new replay."""
    if task != "kitchen-batch":
        return []
    group = review / "group-3"
    moved = []
    for name in ["downloads", "operations", "parsed.json"]:
        source = group / name
        if source.exists():
            recorded = group / "recorded"
            recorded.mkdir(exist_ok=True)
            shutil.move(str(source), recorded / name)
            moved.append(str((recorded / name).relative_to(review)))
    return moved


def stage(task, dest, mapping):
    source = public / "inputs" / task
    dest.mkdir(parents=True, exist_ok=True)
    if not (dest / "original").exists():
        shutil.copytree(source, dest / "original")
        shutil.copy2(source / "TASK.md", dest / "TASK.md")
    groups = []
    closed = 0
    for rep in range(1, protocol["attemptsPerTaskCondition"] + 1):
        quartet = [item for item in mapping if item["task"] == task and item["repetition"] == rep]
        entries = []
        for item in sorted(quartet, key=lambda item: item["position"]):
            alias = item["alias"]
            build = public / "firsts" / item["id"]
            output = dest / alias
            frozen = (build / "capture.json").exists()
            if frozen:
                closed += 1
                if not output.exists() and (build / "site").is_dir():
                    shutil.copytree(build / "site", output)
            entry = alias + "/index.html"
            state = "pending" if not frozen else "ready" if (dest / entry).is_file() else "no-entry"
            entries.append(dict(alias=alias, entry=entry, state=state))
        groups.append(dict(group=rep, entries=entries))
    summary = dict(task=task, groups=groups, viewports=protocol["viewports"])
    (dest / "comparison.json").write_text(json.dumps(summary, indent=2) + "\n")
    print(task, closed, "of", sum(len(g["entries"]) for g in groups), "preserved")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("task", choices=protocol["tasks"])
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    mapping = json.loads((public / "identity-reveal.json").read_text())
    if args.output.exists():
        parser.error("Use a new directory for replay.")
    snapshot = f"{REVIEW_REVISION}:arena/transfer-third/reviews/{args.task}"
    with subprocess.Popen(["git", "archive", snapshot], cwd=public.parents[1], stdout=subprocess.PIPE) as archive:
        with tarfile.open(fileobj=archive.stdout, mode="r|") as records:
            records.extractall(args.output / "review", filter="data")
    for adapted in portable_review_scripts(args.output / "review"):
        print("Replay path adapted:", adapted)
    for saved in prepare_fresh_outputs(args.task, args.output / "review"):
        print("Original observation retained:", saved)
    stage(args.task, args.output, mapping)
    judging = public / "judging" / args.task
    if judging.is_dir():
        for file in judging.iterdir():
            if file.is_file():
                shutil.copy2(file, args.output / file.name)
    print(args.output)
    for report in sorted((args.output / "review").glob("group-*/review.md")):
        print("Review instructions: " + str(report))
    for script in sorted(args.output.rglob("replay.sh")):
        print("Replay shortcut: bash " + str(script))
