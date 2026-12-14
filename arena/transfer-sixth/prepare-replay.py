#!/usr/bin/env python3
"""Prepare a task's preserved anonymous products for an independent replay."""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
import tarfile

REVIEW_REVISION = "e4a3fd6b4e2bb5f73abb999010e5389eddfe32df"

public = Path(__file__).resolve().parent
protocol = json.loads((public / "protocol.json").read_text())


def stage(task, dest, mapping, repetition=None):
    dest.mkdir(parents=True, exist_ok=True)
    original = dest / "original"
    if not original.exists():
        source = public / "inputs" / task
        shutil.copytree(source, original)
        shutil.copy2(source / "TASK.md", dest / "TASK.md")
    reference_inputs = dest / "inputs/heat-sheet"
    reference_inputs.mkdir(parents=True, exist_ok=True)
    shutil.copy2(public / "inputs/heat-sheet/entries.csv", reference_inputs / "entries.csv")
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
    judging = public / "judging" / args.task
    if judging.exists():
        shutil.copytree(judging, args.output / "judging")
    if judging.exists():
        for name in ("REVIEW.md", "review-format.json", "review-protocol.json", "visual-steps.md"):
            if (judging / name).exists():
                shutil.copy2(judging / name, args.output / name)
    for name in ("label-project.json", "graph-review.dot"):
        source = judging / name
        if source.exists():
            (args.output / "visual-inputs").mkdir(exist_ok=True)
            shutil.copy2(source, args.output / "visual-inputs" / name)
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
                snapshot = f"{REVIEW_REVISION}:arena/transfer-sixth/reviews/{args.task}/{name}"
                with subprocess.Popen(["git", "archive", snapshot], cwd=public.parents[1],
                                      stdout=subprocess.PIPE) as archive:
                    with tarfile.open(fileobj=archive.stdout, mode="r|") as records:
                        records.extractall(args.output / "review" / name, filter="data")
                    archive.wait()
                    if archive.returncode:
                        raise RuntimeError("Could not restore recorded review " + name)
    print(json.dumps({"output": str(args.output), "groups": groups}))
