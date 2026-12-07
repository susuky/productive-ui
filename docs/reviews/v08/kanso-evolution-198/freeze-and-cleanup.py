#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
from urllib.parse import unquote,urlparse
import json,os,re,socket,shutil
R=Path("/home/nvidia/ping/productive-ui");D=R/"docs/reviews/v08/kanso-evolution-198";E=R/"evidence/v08/kanso-evolution-198";W=R/".artifacts/kanso-evolution-198"
O=E/"final-freeze";O.mkdir(exist_ok=False)
def dump(name,value):(O/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+"\n")
def port_open(n):
 with socket.socket()as sock:return sock.connect_ex(("127.0.0.1",n))==0
def bytes_in(path):return sum(file.stat().st_size for file in path.rglob("*")if file.is_file()and not file.is_symlink())
def capacity():
 import subprocess
 df=subprocess.check_output(["df","-P","/"],text=True);assert int(df.splitlines()[1].split()[4][:-1])<80;return df
result={"at":datetime.now(timezone.utc).isoformat(),"complete":False,"deletedOwnedDirectories":[],"actualWrites":False,"gitActions":False}
try:
 result["dfBefore"]=capacity()
 reports=["README.md","native-transfer-proof.md","failure-ledger.md","matched-measurements.md","screen-view-ledger-through-1c.md","screen-view-ledger-final.md"]
 for name in reports:assert(D/name).is_file(),name
 receipts=["candidate-1d-build.json","candidate-1d-reconnect-cold/verification.json","candidate-1d-fresh-restore/verification.json","final-original-native-audit/verification.json","native-markdown-reconnect-differences/verification.json"]
 result["gates"]=[]
 for path in receipts:
  value=json.loads((E/path).read_text());assert value["complete"],path
  result["gates"].append({"path":str((E/path).relative_to(R)),"complete":True})
 source=json.loads((E/"candidate-1d-source-manifest.json").read_text());paths=[row["path"]for row in source["files"]];assert len(paths)==8
 result["sourceFiles"]=[]
 for row in source["files"]:
  post=R/row["postimage"];candidate=W/"source-candidate-1d"/row["path"]
  assert post.read_bytes()==candidate.read_bytes(),row["path"]
  if row["preimage"]:assert(R/row["preimage"]).read_bytes()==(W/"source-baseline"/row["path"]).read_bytes(),row["path"]
  result["sourceFiles"].append({**row,"frozenPostimageMatchesCandidate":True,"frozenPreimageMatchesCapturedBaseline":bool(row["preimage"])})
 result["earlierFrozenSourceMatches"]=[]
 for version in("1a","1b","1c"):
  manifest=json.loads((E/("candidate-"+version+"-source-manifest.json")).read_text())
  rows=manifest.get("files")or manifest.get("changes")
  assert rows
  checked=[]
  for row in rows:
   rel=row["path"];post=E/("source-candidate-"+version)/rel
   assert post.read_bytes()==(W/("source-candidate-"+version)/rel).read_bytes(),(version,rel)
   checked.append(rel)
  result["earlierFrozenSourceMatches"].append({"version":version,"files":checked,"completeBytesExact":True})
 C=W/"source-candidate-1d"
 result["fullCandidateSourceInventory"]=[{"path":str(file.relative_to(C)),"bytes":file.stat().st_size}for file in sorted(C.rglob("*"))if file.is_file()and not file.is_symlink()and "node_modules"not in file.relative_to(C).parts and "dist"not in file.relative_to(C).parts]
 result["exactCandidateEntry"]=json.loads((E/"candidate-1d-reconnect-cold/verification.json").read_text())["exactCandidateEntry"]
 links=[];broken=[]
 for name in reports:
  for target in re.findall(r"\[[^\]]*\]\(([^)]+)\)",(D/name).read_text()):
   if target.startswith(("#","http://","https://","mailto:")):continue
   raw=target.split("#",1)[0].split("?",1)[0];path=(D/unquote(raw)).resolve()
   entry={"from":str((D/name).relative_to(R)),"target":target,"exists":path.exists()}
   links.append(entry)
   if not entry["exists"]:broken.append(entry)
 result["focusedLinks"]={"count":len(links),"broken":broken};dump("focused-links.json",links);assert not broken,broken
 assert all(not port_open(port)for port in(24430,24431,24432,24433))
 assert port_open(19544);assert Path("/proc/3307356").exists()
 owned=[path for path in W.iterdir()if path.is_dir()and not path.is_symlink()and(path.name.endswith("profile")or path.name.endswith("runtime"))and(path.name.startswith("baseline")or path.name.startswith("candidate"))]
 active=[]
 for entry in Path("/proc").iterdir():
  if not entry.name.isdigit():continue
  try:command=(entry/"cmdline").read_bytes().replace(b"\0",b" ").decode(errors="replace")
  except(OSError,ProcessLookupError):continue
  for path in owned:
   if str(path)in command:active.append({"pid":int(entry.name),"directory":str(path.relative_to(R)),"command":command})
 result["activeOwnedRuntimeProcesses"]=active;assert not active,active
 evidence=[{"path":str(path.relative_to(R)),"bytes":path.stat().st_size}for path in sorted(E.rglob("*"))if path.is_file()and O not in path.parents]
 documents=[{"path":str(path.relative_to(R)),"bytes":path.stat().st_size}for path in sorted(D.rglob("*"))if path.is_file()]
 dump("evidence-manifest.json",{"at":result["at"],"files":evidence,"count":len(evidence),"bytes":sum(x["bytes"]for x in evidence)})
 dump("document-manifest.json",{"at":result["at"],"files":documents,"count":len(documents),"bytes":sum(x["bytes"]for x in documents)})
 result["evidenceFrozen"]={"files":len(evidence),"bytes":sum(x["bytes"]for x in evidence)}
 dump("source-freeze-before-cleanup.json",result)
 for path in sorted(owned):
  assert path.parent==W and not path.is_symlink()
  size=bytes_in(path);shutil.rmtree(path)
  result["deletedOwnedDirectories"].append({"path":str(path.relative_to(R)),"bytes":size,"removed":not path.exists()})
 result["ownedPortsClosed"]={str(port):not port_open(port)for port in(24430,24431,24432,24433)}
 result["shared19544Alive"]=port_open(19544);result["sharedPID3307356Exists"]=Path("/proc/3307356").exists()
 result["dfAfter"]=capacity();result["complete"]=True
finally:
 dump("verification.json",result)
 print(json.dumps({"complete":result["complete"],"entry":result.get("exactCandidateEntry"),"sourceFiles":len(result.get("sourceFiles",[])),"evidence":result.get("evidenceFrozen"),"deletedOwnedDirectories":result["deletedOwnedDirectories"],"ports":result.get("ownedPortsClosed"),"df":result.get("dfAfter")},ensure_ascii=False))
