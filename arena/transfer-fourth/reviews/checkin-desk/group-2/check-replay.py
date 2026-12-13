#!/usr/bin/env python3
"""Check the new files and ordinary inputs produced by replay.cjs."""
from pathlib import Path
from collections import Counter
import datetime
import json
import os
import runpy
import sys

base = Path(__file__).resolve().parent
os.chdir(base)
target = Path(sys.argv[1]).resolve()
if not target.is_relative_to(base / "replay"):
    raise SystemExit("Pass a replay directory created by replay.cjs.")
parser = runpy.run_path(str(base / "parse-downloads.py"))
load = parser["load"]
aliases = [x["alias"] for g in load("../../comparison.json")["groups"] if g["group"] == 2 for x in g["entries"]]
sizes = load("../../review.json")["viewports"]
records = {}
for file in sorted(target.rglob("downloads/*/*")):
    if file.is_file():
        try:
            records[str(file.relative_to(target))] = parser["parsed"](file)
        except Exception as exc:
            records[str(file.relative_to(target))] = {"matches": False, "error": str(exc)}
missing, received, phones, inputs = [], [], [], []
def require(path):
    if not path.is_file():
        missing.append(str(path.relative_to(target)))
for alias in aliases:
    for width, height in sizes:
        for state in ("initial", "active"):
            require(target / "visual" / alias / f"{width}x{height}" / f"{state}.png")
    require(target / "fixed" / alias / "upgrade/01-upgrade.json")
    require(target / "fixed" / alias / "work/09-reopened.png")
    require(target / "transfer" / alias / "09-original/09-legacy-search.png")
    for width, height in sizes[1:]:
        folder = target / "transfer" / alias / f"{width}x{height}"
        require(folder / "steps.json")
        require(folder / "received-first.png")
        if (folder / "steps.json").is_file():
            trace = load(folder / "steps.json")
            first = next((x for x in trace if x.get("type") == "view"), {})
            typed = [x for x in trace if x.get("type") == "first entry"]
            received.append({"alias": alias, "viewport": [width, height], "firstView": first.get("stem")})
            phones.append({"alias": alias, "viewport": [width, height],
                           "matches": len(typed) == 3 and [x.get("received") for x in typed] == [parser["N2"], "C114", "補發票卡"] and all(x.get("focused") for x in typed)})
        for app in ("12-desktop", "12-original"):
            require(folder / app / "12-next-saved.png")
            for stage in ("returned", "list", "next"):
                if not list((folder / app / "downloads" / stage).glob("*")):
                    missing.append(str((folder / app / "downloads" / stage).relative_to(target)))
for file in sorted(target.rglob("steps.json")):
    for row in load(file):
        if row.get("type") == "first entry":
            inputs.append({"trace": str(file.relative_to(target)), "label": row.get("label"),
                           "matches": bool(row.get("focused")) and row.get("received") == row.get("expected")})
failed_frames = [str(p.relative_to(target)) for p in target.rglob("failed-*.png")]
mismatches = [path for path, result in records.items() if not result["matches"]]
summary = {"nativeFiles": len(records), "byType": dict(Counter(Path(p).suffix.lower() for p in records)),
           "nativeMismatches": len(mismatches), "missing": len(missing), "failedFrames": len(failed_frames),
           "firstInputs": len(inputs), "firstInputMismatches": sum(not x["matches"] for x in inputs),
           "phoneReceives": len(received), "phoneInputSequences": len(phones),
           "phoneInputMismatches": sum(not x["matches"] for x in phones),
           "firstReceiveViewMismatches": sum(x["firstView"] != "received-first" for x in received)}
result = {"checkedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(), "summary": summary,
          "mismatches": mismatches, "missing": missing, "failedFrames": failed_frames,
          "files": records, "firstInputs": inputs, "phoneInputs": phones, "receives": received}
(target / "root-check.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
print(json.dumps(summary, ensure_ascii=False))
if missing or failed_frames or mismatches or len(received) != 16 or len(phones) != 16 or any(not x["matches"] for x in inputs + phones) or any(x["firstView"] != "received-first" for x in received):
    raise SystemExit(1)
