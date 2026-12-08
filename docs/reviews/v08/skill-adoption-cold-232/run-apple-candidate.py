#!/usr/bin/env python3
"""Replay only the Apple lookup candidate against the sealed f1 data.

Run from the project:
  python3 docs/reviews/v08/skill-adoption-cold-232/run-apple-candidate.py
Writes only evidence/v08/skill-adoption-cold-232/candidate/.
No network; no canonical source edits.
"""
import json
from pathlib import Path
import shutil
import subprocess
import sys

REPO = Path(__file__).resolve().parents[4]
BASE = REPO / "evidence/v08/skill-adoption-cold-232"
SEALED = BASE / "runtime/skill"
CANDIDATE = BASE / "candidate"
OUT = CANDIDATE / "results"
OUT.mkdir(parents=True, exist_ok=True)
(CANDIDATE / "data").mkdir(parents=True, exist_ok=True)
for name in ("apple-guidance.json", "apple-topics.json", "apple-frameworks.json"):
    shutil.copyfile(SEALED / "data" / name, CANDIDATE / "data" / name)

CASES = [
    ("macos-typography-query",
     ["typography", "--platform", "Mac", "--framework", "Tauri"],
     0, "typography", "Typography"),
    ("macos-typography-id",
     ["--id", "typography", "--platform", "Mac", "--framework", "Tauri"],
     0, "typography", "Typography"),
    ("tauri-menus-two",
     ["menus", "--framework", "Tauri", "--limit", "2"],
     0, "menus", "Menus"),
    ("iphone-typography-focused",
     ["typography", "--platform", "iPhone", "--framework", "UIKit", "--limit", "1"],
     0, "typography", "Dynamic Type layout and largest text"),
    ("iphone-uikit-keyboard",
     ["--id", "keyboard-layout-guide", "--platform", "iPhone", "--framework", "UIKit"],
     0, "keyboard-layout-guide", "UIKit UIKeyboardLayoutGuide"),
    ("mac-uikit-keyboard-excluded",
     ["--id", "keyboard-layout-guide", "--platform", "Mac", "--framework", "UIKit"],
     2, None, None),
    ("tauri-uikit-keyboard-excluded",
     ["--id", "keyboard-layout-guide", "--platform", "iPhone", "--framework", "Tauri"],
     2, None, None),
    ("context-menus-exact",
     ["context", "menus", "--platform", "Mac", "--limit", "1"],
     0, "context-menus", "Context menus"),
    ("menu-bar-exact",
     ["menu", "bar", "--platform", "Mac", "--limit", "1"],
     0, "the-menu-bar", "The menu bar"),
]

def run(label, script, args):
    argv = [sys.executable, str(script), *args, "--format", "json"]
    result = subprocess.run(argv, cwd=REPO, text=True, capture_output=True,
                            timeout=15)
    raw = {"name": label, "argv": argv, "returncode": result.returncode,
           "stdout": result.stdout, "stderr": result.stderr}
    (OUT / (label + ".json")).write_text(
        json.dumps(raw, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return raw, json.loads(result.stdout)

summary = []
for name, args, code, first_id, title in CASES:
    baseline_raw, baseline = run(name + "-f1", SEALED / "scripts/apple-guidance.py", args)
    candidate_raw, candidate = run(name + "-candidate", CANDIDATE / "scripts/apple-guidance.py", args)
    rows = candidate["results"]
    checks = {
        "returncode": candidate_raw["returncode"] == code,
        "first_id": (rows[0]["id"] if rows else None) == first_id,
        "title": (rows[0]["title"] if rows else None) == title,
        "unique_ids": len({r["id"] for r in rows}) == len(rows),
        "implementation_route_preserved":
            candidate["implementation_route"] == baseline["implementation_route"],
    }
    if name.startswith("macos-typography"):
        checks["generic_topic_actions"] = bool(rows) and rows[0]["platforms"] == [] and (
            "Larger Accessibility Text Sizes" not in " ".join(rows[0]["review_actions"]))
    if name in {"iphone-typography-focused", "iphone-uikit-keyboard"}:
        checks["focused_entry_unchanged"] = rows == baseline["results"]
    if name == "tauri-menus-two":
        checks["two_results"] = len(rows) == 2
    summary.append({
        "case": name, "baseline_returncode": baseline_raw["returncode"],
        "baseline_ids": [r["id"] for r in baseline["results"]],
        "candidate_returncode": candidate_raw["returncode"],
        "candidate_ids": [r["id"] for r in rows],
        "checks": checks, "passed": all(checks.values())
    })

result = {
    "baseline_commit": "f1f5592c365a072e3ba34bb1dac43e32e75aaa1a",
    "candidate": str(CANDIDATE / "scripts/apple-guidance.py"),
    "cases": summary, "all_passed": all(row["passed"] for row in summary)
}
(OUT / "summary.json").write_text(
    json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps(result, ensure_ascii=False, indent=2))
raise SystemExit(0 if result["all_passed"] else 1)
