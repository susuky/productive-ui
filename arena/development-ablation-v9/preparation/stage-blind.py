#!/usr/bin/env python3
"""Stage the complete stopped pair for a fresh anonymous development review."""
from pathlib import Path
import json,os,shutil,sys,datetime
BASE=Path(__file__).resolve().parents[1]
task=sys.argv[1]
assert task in {"cue-desk","tool-loans","sql-workspaces"}
if task == "sql-workspaces":
 assert json.loads((BASE/"mechanism-review/decision.json").read_text())["advanceToConditionalSQL"] is True
 assignments=BASE/"conditional-sql/assignments.json"
else:
 assignments=BASE/"private/assignments.json"
rows=[r for r in json.loads(assignments.read_text()) if r["task"]==task]
assert len(rows)==2
for r in rows:
 assert (BASE/"firsts"/r["id"]/"capture.json").is_file(),r["id"]
blind=BASE/"conditional-sql/blind" if task == "sql-workspaces" else BASE/"blind"/task
comparison=json.loads((blind/"comparison.json").read_text())
for r in rows:
 target=blind/r["alias"]
 assert not target.exists(),r["alias"]
 shutil.copytree(BASE/"firsts"/r["id"]/"site",target,copy_function=os.link)
 for entry in comparison["entries"]:
  if entry["alias"]==r["alias"]:entry["state"]="ready"
(blind/"comparison.json").write_text(json.dumps(comparison,indent=2)+"\n")
(blind/"ready.json").write_text(json.dumps({"stagedAt":datetime.datetime.now(datetime.timezone.utc).isoformat(),"aliases":[r["alias"] for r in sorted(rows,key=lambda r:r["position"])],"completeStoppedPair":True},indent=2)+"\n")
print("Anonymous pair ready",task)
