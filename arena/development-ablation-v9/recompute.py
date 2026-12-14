#!/usr/bin/env python3
"""Summarize preserved developmental observations without adoption weight."""
from pathlib import Path
from collections import Counter
import json
ROOT=Path(__file__).resolve().parent
load=lambda p:json.loads(p.read_text())
mapping=load(ROOT/"identity-reveal.json")
summary={"purpose":"Development only","firstSubmissions":6,"adoptionWeight":0,"tasks":{},"preference":{m:dict(wins=0,ties=0,losses=0,unobserved=0) for m in ["visual","ease","overall"]},"timing":[],"actualModel":None,"actualReasoning":None,"actualTokens":None,"costUSD":None}
def tiers(v):
 return v.get("tiers",v.get("order")) if isinstance(v,dict) else v
for task in ["cue-desk","tool-loans","sql-workspaces"]:
 folder=ROOT/"reviews"/task;result=load(folder/"results.json");rank=load(folder/"rankings.json")
 rows=[r for r in mapping if r["task"]==task]
 ca=next(r["alias"] for r in rows if r["condition"]=="candidate");re=next(r["alias"] for r in rows if r["condition"]=="release")
 checks=[c for p in result["products"] for c in p["checks"]]
 observed=[v for c in checks for v in c["designatedViewportObservations"]]
 summary["tasks"][task]={"cores":len(checks),"coreStatus":dict(Counter(c["status"] for c in checks)),"designatedViewports":len(observed),"viewportStatus":dict(Counter(v["status"] for v in observed)),"source":str((folder/"results.json").relative_to(ROOT))}
 for metric in summary["preference"]:
  order={alias:i for i,tier in enumerate(tiers(rank[metric])) for alias in tier}
  outcome="unobserved" if ca not in order or re not in order else "wins" if order[ca]<order[re] else "ties" if order[ca]==order[re] else "losses"
  summary["preference"][metric][outcome]+=1
for row in mapping:
 d=load(ROOT/"firsts"/row["id"]/"delivery.json")
 summary["timing"].append({**row,"startedAt":d.get("startedAt"),"endedAt":d.get("endedAt"),"workingSeconds":d.get("observedWorkingSeconds"),"queueSeconds":d.get("observedQueueSeconds"),"source":f"firsts/{row['id']}/delivery.json"})
summary["coreRecords"]=sum(v["cores"] for v in summary["tasks"].values())
summary["designatedViewportRecords"]=sum(v["designatedViewports"] for v in summary["tasks"].values())
summary["sqlFirstVisualEnvironment"]="Google Chrome 152.0.7977.82"
summary["sqlSeparateVisual159"]="reviews/sql-visual-159/visual.json; retained separately, no extra preference pair"
summary["independentEntryDecision"]="final-gate-review/decision.json"
(ROOT/"summary.json").write_text(json.dumps(summary,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({k:summary[k] for k in ["firstSubmissions","adoptionWeight","coreRecords","designatedViewportRecords","preference"]},ensure_ascii=False))
