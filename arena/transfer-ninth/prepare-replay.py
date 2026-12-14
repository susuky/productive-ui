#!/usr/bin/env python3
"""Prepare one recorded ninth-study task and its native evidence."""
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
shutil.copytree(PUBLIC/"inputs"/args.task/"inputs",dest/"original",ignore=shutil.ignore_patterns("node_modules"))
shutil.copy2(PUBLIC/"inputs"/args.task/"TASK.md",dest/"TASK.md")
shutil.copytree(PUBLIC/"judging"/args.task,dest/"judging")
for name in ["REVIEW.md","review-format.json","review-protocol.json","visual-steps.md","environment.md","review-output-format.json"]:
 shutil.copy2(PUBLIC/"judging"/args.task/name,dest/name)
if args.task=="svg":
 (dest/"original/asciiflow-deps").mkdir(exist_ok=True)
 shutil.copy2(PUBLIC/"publication/public-rebuild/package.json",dest/"original/asciiflow-deps/package.json")
 shutil.copy2(PUBLIC/"publication/public-rebuild/README.md",dest/"REBUILD.md")
mapping=json.loads((PUBLIC/"identity-reveal.json").read_text());groups=[]
for repetition in ([args.group] if args.group else [1,2,3]):
 entries=[]
 for row in sorted([r for r in mapping if r["task"]==args.task and r["repetition"]==repetition],key=lambda x:x["position"]):
  alias=row["alias"];first=PUBLIC/"firsts"/row["id"]/"site"
  if first.is_dir():shutil.copytree(first,dest/alias)
  entries.append({"alias":alias,"entry":alias+"/index.html","state":"ready" if (dest/alias/"index.html").is_file() else "no-entry"})
 name=f"group-{repetition}";shutil.copytree(PUBLIC/"reviews"/args.task/name,dest/"recorded-review"/name)
 (dest/"review"/name).mkdir(parents=True)
 groups.append({"group":repetition,"entries":entries})
(dest/"comparison.json").write_text(json.dumps({"task":args.task,"groups":groups,"viewports":protocol["viewports"],"recordedReview":"recorded-review; original independent observations and scripts"},indent=2)+"\n")
fence=chr(96)*3
readme='# Replay '+args.task+'\n\nRun from this directory:\n\n'+fence+'sh\npython3 -m http.server 8000\n'+fence+'\n\nOpen one product at a time in a fresh browser context. Use the order in comparison.json:\n\n'
for group in groups:
 readme+='## Group '+str(group['group'])+'\n\n'
 for item in group['entries']:
  readme+='- '+item['alias']+': http://localhost:8000/'+item['entry']+' ('+item['state']+')\n'
 readme+='\n'
readme+='Read TASK.md and environment.md, then follow REVIEW.md and visual-steps.md. Save your visual judgments before reading the functional answers in judging/. Use real keyboard and touch actions, native downloads and fresh receiving contexts. Write your observations in review/group-N/.\n\nThe complete original judgments, native files, screenshots, interactive scripts and command logs are in recorded-review/group-N/. Those files preserve the observed runs and their original server and browser paths. Compare your new observations with these records.\n\nThe starting files are in original/. For ASCIIFlow, its supplied runtime is original/asciiflow-original-site/; REBUILD.md gives the original source build commands.\n'
(dest/'README.md').write_text(readme)
print(json.dumps({"output":str(dest),"task":args.task,"groups":groups}))
