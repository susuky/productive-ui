#!/usr/bin/env python3
"""Prepare the recorded anonymous products and native evidence for one task."""
from pathlib import Path
import argparse,json,shutil
PUBLIC=Path(__file__).resolve().parent
protocol=json.loads((PUBLIC/"protocol.json").read_text())
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument("task",choices=protocol["tasks"])
parser.add_argument("--output",required=True,type=Path)
parser.add_argument("--group",type=int,choices=[1,2,3])
args=parser.parse_args();dest=args.output.resolve()
if dest.exists():parser.error("Choose a new replay directory.")
dest.mkdir(parents=True)
shutil.copytree(PUBLIC/"inputs"/args.task,dest/"original")
shutil.copy2(PUBLIC/"inputs"/args.task/"TASK.md",dest/"TASK.md")
if (PUBLIC/"inputs"/args.task/"fixtures").is_dir():
 shutil.copytree(PUBLIC/"inputs"/args.task/"fixtures",dest/"fixtures")
shutil.copytree(PUBLIC/"judging"/args.task,dest/"judging")
for name in ["REVIEW.md","review-format.json","review-protocol.json","visual-steps.md"]:
 shutil.copy2(PUBLIC/"judging"/args.task/name,dest/name)
mapping=json.loads((PUBLIC/"identity-reveal.json").read_text());groups=[]
for repetition in ([args.group] if args.group else [1,2,3]):
 entries=[]
 for row in sorted([r for r in mapping if r["task"]==args.task and r["repetition"]==repetition],key=lambda x:x["position"]):
  alias=row["alias"];shutil.copytree(PUBLIC/"firsts"/row["id"]/"site",dest/alias)
  entries.append({"alias":alias,"entry":alias+"/index.html","state":"ready"})
  shutil.copytree(PUBLIC/"visual"/args.task/alias,dest/"recorded-visual"/alias)
 name=f"group-{repetition}";shutil.copytree(PUBLIC/"reviews"/args.task/name,dest/"review"/name)
 groups.append({"group":repetition,"entries":entries})
selected_aliases={entry["alias"] for group in groups for entry in group["entries"]}
path_rows=[]
for row in json.loads((PUBLIC/"publication/source-path-corrections.json").read_text())["rows"]:
 parts=Path(row["recorded"]).parts
 if parts[1]==args.task and parts[2] in selected_aliases:
  path_rows.append({"recorded":"recorded-visual/"+"/".join(parts[2:]),"actual":"recorded-visual/"+"/".join(Path(row["actual"]).parts[2:]),"source":row})
(dest/"source-path-corrections.json").write_text(json.dumps({"originalFilesUnchanged":True,"rows":path_rows},indent=2)+"\n")
(dest/"comparison.json").write_text(json.dumps({"task":args.task,"groups":groups,"viewports":protocol["viewports"],"recordedVisual":"recorded-visual; captures and observations from the original independent review"},indent=2)+"\n")
print(json.dumps({"output":str(dest),"task":args.task,"groups":groups}))
