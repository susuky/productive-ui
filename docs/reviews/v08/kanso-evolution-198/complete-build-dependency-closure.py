#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime, timezone
import json, os, re, shutil, subprocess
R=Path("/home/nvidia/ping/productive-ui");K=Path("/home/nvidia/ping/kanso")
E=R/"evidence/v08/kanso-evolution-198";W=R/".artifacts/kanso-evolution-198";C=W/"source-candidate-1a"
O=E/"readonly-build-dependencies";O.mkdir(exist_ok=False)
assert (E/"candidate-1a-build-1.log").is_file()
df=subprocess.check_output(["df","-P","/"],text=True);assert int(df.splitlines()[1].split()[4][:-1])<80
imports=re.compile(r"""(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)["']([^"']+)["']""")
pending=[];edges=[];copied=[]
for path in (C/"src").rglob("*"):
 if path.is_file() and path.suffix in (".ts",".tsx",".js",".mjs"):
  for spec in imports.findall(path.read_text()):
   if spec.startswith("."):
    target=(path.parent/spec).resolve()
    if target.is_relative_to(C/"server"):
     pending.append(target.relative_to(C));edges.append({"from":str(path.relative_to(C)),"import":spec,"to":str(target.relative_to(C))})
seen=set()
while pending:
 rel=pending.pop()
 if rel in seen:continue
 seen.add(rel)
 assert str(rel).startswith(("server/","shared/")),str(rel)
 source=K/rel;target=C/rel
 assert source.is_file(),str(source)
 data=source.read_bytes()
 if target.exists():
  assert target.read_bytes()==data,"Existing frozen dependency differs: "+str(rel)
 else:
  target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data)
 for destination in (O/rel,):
  destination.parent.mkdir(parents=True,exist_ok=True);destination.write_bytes(data)
 copied.append({"path":str(rel),"bytes":len(data),"source":str(source),"capturedAt":datetime.now(timezone.utc).isoformat(),"exactBytes":target.read_bytes()==data})
 for typeSuffix in (".d.mts",".d.ts"):
  declaration=source.with_suffix(typeSuffix)
  if declaration.is_file():
   drel=declaration.relative_to(K);db=declaration.read_bytes()
   for destination in (C/drel,O/drel):
    if destination.exists():assert destination.read_bytes()==db
    else:destination.parent.mkdir(parents=True,exist_ok=True);destination.write_bytes(db)
   copied.append({"path":str(drel),"bytes":len(db),"source":str(declaration),"exactBytes":True})
 if source.suffix in (".js",".mjs",".ts"):
  for spec in imports.findall(source.read_text()):
   if not spec.startswith("."):continue
   dep=(source.parent/spec).resolve()
   if dep.is_relative_to(K/"server") or dep.is_relative_to(K/"shared"):
    assert dep.is_file(),str(dep)
    pending.append(dep.relative_to(K));edges.append({"from":str(rel),"import":spec,"to":str(dep.relative_to(K))})
receipt={"at":datetime.now(timezone.utc).isoformat(),"reason":"Missing frontend-imported pure module source in thin candidate caused retained first typecheck failure","actualWrites":False,"copied":copied,"bytes":sum(x["bytes"] for x in copied),"importEdges":edges,"dfBefore":df}
(E/"candidate-1a-build-dependency-receipt.json").write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+"\n")
commands=[["node",str(C/"node_modules/typescript/bin/tsc"),"--noEmit"],["node",str(C/"node_modules/vite/bin/vite.js"),"build","--configLoader","runner"]]
build={"at":datetime.now(timezone.utc).isoformat(),"commands":[],"complete":False}
try:
 for i,command in enumerate(commands):
  log=E/f"candidate-1a-build-qualified-{i+1}.log";assert not log.exists()
  with log.open("w") as stream:result=subprocess.run(command,cwd=C,stdout=stream,stderr=subprocess.STDOUT,timeout=420,env={**os.environ,"NODE_ENV":"production","DOTENV_CONFIG_PATH":str(W/"no-dotenv-file")})
  build["commands"].append({"argv":command,"exit":result.returncode,"log":str(log.relative_to(R))})
  if result.returncode:raise RuntimeError("Build gate failed; retained "+str(log))
 build["distEntry"]=(C/"dist/index.html").read_text()
 build["distFiles"]=[{"path":str(p.relative_to(C/"dist")),"bytes":p.stat().st_size} for p in sorted((C/"dist").rglob("*")) if p.is_file()]
 build["complete"]=True
finally:
 build["dfAfter"]=subprocess.check_output(["df","-P","/"],text=True)
 (E/"candidate-1a-build-qualified.json").write_text(json.dumps(build,ensure_ascii=False,indent=2)+"\n")
 print(json.dumps({"dependencies":len(copied),"dependencyBytes":receipt["bytes"],**{k:v for k,v in build.items() if k!="distFiles"}},ensure_ascii=False))
