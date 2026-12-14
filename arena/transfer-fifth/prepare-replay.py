#!/usr/bin/env python3
"""Prepare a task's preserved anonymous products for an independent replay."""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
import tarfile

REVIEW_REVISION = '923d17b23fbb2fec69b2c13743cabe8c9f2b72cd'

public = Path(__file__).resolve().parent
protocol = json.loads((public / "protocol.json").read_text())


def stage(task, dest, mapping, repetition=None):
    dest.mkdir(parents=True, exist_ok=True)
    original = dest / "original"
    if not original.exists():
        source = public / "inputs" / task
        if task == "svg-palettes":
            original.mkdir()
            for path in source.iterdir():
                if path.name == "app":
                    continue
                if path.is_dir():
                    shutil.copytree(path, original / path.name)
                else:
                    shutil.copy2(path, original / path.name)
        else:
            shutil.copytree(source, original)
        shutil.copy2(source / "TASK.md", dest / "TASK.md")
    groups = []
    for rep in range(1, protocol["attemptsPerTaskCondition"] + 1):
        if repetition and rep != repetition:
            continue
        quartet = [row for row in mapping if row["task"] == task and row["repetition"] == rep]
        entries = []
        for row in sorted(quartet, key=lambda row: row["position"]):
            build = public / "firsts" / row["id"]
            alias = row["alias"]
            frozen = (build / "capture.json").is_file()
            if frozen and (build / "site").is_dir() and not (dest / alias).exists():
                shutil.copytree(build / "site", dest / alias)
            entry = alias + "/index.html"
            state = "pending" if not frozen else "ready" if (dest / entry).is_file() else "no-entry"
            entries.append({"alias": alias, "entry": entry, "state": state})
        groups.append({"group": rep, "entries": entries})
    (dest / "comparison.json").write_text(json.dumps({
        "task": task, "groups": groups, "viewports": protocol["viewports"]
    }, indent=2) + "\n")
    return groups


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("task", choices=protocol["tasks"])
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--group", type=int, choices=(1, 2, 3))
    args = parser.parse_args()
    if args.output.exists():
        parser.error("Choose a new replay directory.")
    mapping = json.loads((public / "identity-reveal.json").read_text())
    groups = stage(args.task, args.output, mapping, args.group)
    if args.task == "svg-palettes":
        shutil.copytree(public / "inputs/svg-palettes/app", args.output / "original/app")
    judging = public / "judging" / args.task
    if judging.exists():
        shutil.copytree(judging, args.output / "judging")
    if judging.exists():
        for name in ("REVIEW.md", "review-format.json", "review-protocol.json"):
            if (judging / name).exists():
                shutil.copy2(judging / name, args.output / name)
    visual = public / "visual" / args.task
    if visual.exists():
        for group in groups:
            for entry in group["entries"]:
                source = visual / entry["alias"]
                if source.exists():
                    shutil.copytree(source, args.output / "visual" / entry["alias"])
    reviews = public / "reviews" / args.task
    if reviews.exists():
        for group in groups:
            name = "group-" + str(group["group"])
            if (reviews / name).exists():
                snapshot = f"{REVIEW_REVISION}:arena/transfer-fifth/reviews/{args.task}/{name}"
                with subprocess.Popen(["git", "archive", snapshot], cwd=public.parents[1],
                                      stdout=subprocess.PIPE) as archive:
                    with tarfile.open(fileobj=archive.stdout, mode="r|") as records:
                        records.extractall(args.output / "review" / name, filter="data")
                    archive.wait()
                    if archive.returncode:
                        raise RuntimeError("Could not restore recorded review " + name)
    adjusted = []
    if args.task == "svg-palettes":
        old_base = "path.resolve(base,'../../../../../arena/transfer-fifth/inputs/svg-palettes/app/dist/editor')"
        new_base = "path.join(base,'original/app/dist/editor')"
        for group in groups:
            folder = args.output / "review" / ("group-" + str(group["group"]))
            for name in ("baseline.cjs", "focus.cjs"):
                target = folder / name
                if target.exists():
                    content = target.read_text()
                    if old_base in content:
                        target.write_text(content.replace(old_base, new_base))
                        adjusted.append(str(target.relative_to(args.output)))
    print(json.dumps({"output": str(args.output), "groups": groups,
                      "baselinePathAdjustedInPreparedCopies": adjusted}))
