#!/usr/bin/env python3
from pathlib import Path
import json, os, subprocess
from datetime import datetime, timezone
R=Path("/home/nvidia/ping/productive-ui");E=R/"evidence/v08/kanso-evolution-198";W=R/".artifacts/kanso-evolution-198";C=W/"source-candidate-1a"
assert (E/"candidate-1a-source-manifest.json").is_file()
df=subprocess.check_output(["df","-P","/"],text=True);assert int(df.splitlines()[1].split()[4][:-1])<80
commands=[["node",str(C/"node_modules/typescript/bin/tsc"),"--noEmit"],["node",str(C/"node_modules/vite/bin/vite.js"),"build","--configLoader","runner"]]
receipt={"at":datetime.now(timezone.utc).isoformat(),"commands":[],"complete":False}
try:
 for i,command in enumerate(commands):
  log=E/f"candidate-1a-build-{i+1}.log"
  with log.open("w") as stream: result=subprocess.run(command,cwd=C,stdout=stream,stderr=subprocess.STDOUT,timeout=420,env={**os.environ,"NODE_ENV":"production","DOTENV_CONFIG_PATH":str(W/"no-dotenv-file")})
  receipt["commands"].append({"argv":command,"exit":result.returncode,"log":str(log.relative_to(R))})
  if result.returncode:raise RuntimeError("Build gate failed; retained "+str(log))
 receipt["distEntry"]=(C/"dist/index.html").read_text()
 receipt["distFiles"]=[{"path":str(p.relative_to(C/"dist")),"bytes":p.stat().st_size} for p in sorted((C/"dist").rglob("*")) if p.is_file()]
 receipt["complete"]=True
finally:
 receipt["dfAfter"]=subprocess.check_output(["df","-P","/"],text=True)
 (E/"candidate-1a-build.json").write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+"\n")
 print(json.dumps({k:v for k,v in receipt.items() if k!="distFiles"},ensure_ascii=False))
