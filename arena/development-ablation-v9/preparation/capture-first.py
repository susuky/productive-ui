#!/usr/bin/env python3
"""Preserve a stopped development submission and stage a complete anonymous pair."""
from pathlib import Path
import json,os,shutil,datetime,sys
BASE=Path(__file__).resolve().parents[1]
rid=sys.argv[1]
assert rid in {"p01","p02","p03","p04","p05","p06"}
run=BASE/"runs"/rid
assert (run/"delivery.json").is_file()
dest=BASE/"firsts"/rid
assert not dest.exists(), "A first submission is already preserved."
dest.mkdir(parents=True)
for name in ["site","output"]:
 shutil.copytree(run/name,dest/name,copy_function=os.link)
for name in ["RUN.md","delivery.json","dispatch-request.json","dispatch-acknowledgement.json"]:
 shutil.copy2(run/name,dest/name)
(dest/"capture.json").write_text(json.dumps({"capturedAt":datetime.datetime.now(datetime.timezone.utc).isoformat(),"run":rid,"firstSubmission":True,"authorStopped":True,"deliveryPreserved":True,"source":"runs/"+rid,"actualModel":None,"actualReasoning":None,"actualTokens":None,"costUSD":None},indent=2)+"\n")
print("Preserved",rid)
