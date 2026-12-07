#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
import json,difflib,subprocess
R=Path("/home/nvidia/ping/productive-ui")
A=Path("/home/nvidia/ping/kanso")
E=R/"evidence/v08/kanso-evolution-198"
W=R/".artifacts/kanso-evolution-198"
O=E/"actual-source-merge-proposal"
P=W/"source-merge-proposal"
O.mkdir(exist_ok=False);P.mkdir(exist_ok=False)
manifest=json.loads((E/"candidate-1d-source-manifest.json").read_text())
result={"at":datetime.now(timezone.utc).isoformat(),"complete":False,"actualWrites":False,"candidateEntry":"/assets/index-BWtQ8J1p.js","files":[]}
def save(path,raw):
 path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(raw)
def patch(a,b,from_name,to_name):
 return "".join(difflib.unified_diff(a.decode().splitlines(True),b.decode().splitlines(True),fromfile=from_name,tofile=to_name))
try:
 df=subprocess.check_output(["df","-P","/"],text=True)
 assert int(df.splitlines()[1].split()[4][:-1])<80
 result["df"]=df
 patches=[]
 for row in manifest["files"]:
  rel=row["path"];target=A/rel
  before=(R/row["preimage"]).read_bytes()if row["preimage"]else b""
  candidate=(R/row["postimage"]).read_bytes()
  current=target.read_bytes()if target.is_file()else b""
  current_exists=target.is_file()
  save(O/"baseline"/rel,before);save(O/"current"/rel,current);save(O/"candidate"/rel,candidate)
  save(O/"current-vs-baseline"/(rel+".patch"),patch(before,current,"baseline/"+rel,"current/"+rel).encode())
  record={"path":rel,"currentExists":current_exists,"currentBytes":len(current),"baselineBytes":len(before),"candidateBytes":len(candidate),"currentEqualsBaseline":current==before,"currentEqualsCandidate":current==candidate}
  if current==candidate:
   merged=current;record["method"]="candidate already present";record["conflicts"]=False
  elif current==before:
   merged=candidate;record["method"]="apply complete candidate to unchanged baseline";record["conflicts"]=False
  else:
   proc=subprocess.run(["diff3","-m",str(O/"current"/rel),str(O/"baseline"/rel),str(O/"candidate"/rel)],stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=30)
   save(O/"merge-stderr"/(rel+".txt"),proc.stderr)
   assert proc.returncode in(0,1),(rel,proc.returncode,proc.stderr.decode())
   merged=proc.stdout;record["method"]="three-way diff3";record["conflicts"]=proc.returncode==1
  save(O/"proposal"/rel,merged)
  if not record["conflicts"]:save(P/rel,merged)
  delta=patch(current,merged,"actual-current/"+rel,"proposal/"+rel)
  save(O/"proposal-vs-current"/(rel+".patch"),delta.encode());patches.append(delta)
  record["proposalBytes"]=len(merged)
  record["actualUnchangedDuringRead"]=(target.is_file()==current_exists and (target.read_bytes()if current_exists else b"")==current)
  assert record["actualUnchangedDuringRead"],rel
  result["files"].append(record)
 result["allAutomaticMergesClean"]=all(not row["conflicts"]for row in result["files"])
 result["conflictingPaths"]=[row["path"]for row in result["files"]if row["conflicts"]]
 (O/"proposal-vs-current.patch").write_text("".join(patches))
 result["complete"]=True
finally:
 (O/"verification.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
 print(json.dumps(result,ensure_ascii=False))
