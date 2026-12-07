#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
import json,os,shutil,difflib,subprocess
R=Path("/home/nvidia/ping/productive-ui");D=R/"docs/reviews/v08/kanso-evolution-198";E=R/"evidence/v08/kanso-evolution-198";W=R/".artifacts/kanso-evolution-198"
A=W/"source-candidate-1b";C=W/"source-candidate-1c";O=E/"source-candidate-1c"
assert not C.exists()and not O.exists()
core=json.loads((E/"candidate-1b-native/verification.json").read_text());assert core["complete"]
assert core["updatedWorker"]["clients"]=={"error":"Not Found"}
df=subprocess.check_output(["df","-P","/"],text=True);assert int(df.splitlines()[1].split()[4][:-1])<80
C.mkdir()
for source in A.iterdir():
 target=C/source.name
 if source.name=="dist":continue
 if source.is_symlink():target.symlink_to(os.readlink(source),target_is_directory=source.is_dir())
 elif source.is_dir():shutil.copytree(source,target,copy_function=os.link,symlinks=True)
 else:os.link(source,target)
path=C/"src/lib/captureDraft.ts";before=path.read_text()
old='        if (response.headers.get("Content-Type")?.includes("application/json")) clients = await response.json();'
new='        if (response.ok && response.headers.get("Content-Type")?.includes("application/json")) clients = await response.json();'
assert before.count(old)==1
after=before.replace(old,new,1);path.unlink();path.write_text(after)
(D/"candidate-1c-from-1b.patch").write_text("".join(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile="a/src/lib/captureDraft.ts",tofile="b/src/lib/captureDraft.ts")))
paths=[item["path"]for item in json.loads((E/"candidate-1b-source-manifest.json").read_text())["files"]];assert len(paths)==8
manifest={"at":datetime.now(timezone.utc).isoformat(),"candidate":str(C.relative_to(R)),"changedFrom1b":["src/lib/captureDraft.ts"],"reason":"Observed update-period JSON error Not Found must use existing ownership behavior instead of being treated as a live-client response","files":[],"actualWrites":False,"dfBefore":df}
O.mkdir();patch=[]
for rel in paths:
 source=C/rel;dest=O/rel;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(source.read_bytes())
 preimage=E/"source-before"/rel
 old=preimage.read_text()if preimage.exists()else""
 patch.extend(difflib.unified_diff(old.splitlines(True),source.read_text().splitlines(True),fromfile="a/"+rel,tofile="b/"+rel))
 manifest["files"].append({"path":rel,"beforeBytes":len(old.encode())if preimage.exists()else None,"afterBytes":source.stat().st_size,"preimage":str(preimage.relative_to(R))if preimage.exists()else None,"postimage":str(dest.relative_to(R))})
(D/"candidate-1c.patch").write_text("".join(patch));(E/"candidate-1c-source-manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
build={"at":datetime.now(timezone.utc).isoformat(),"commands":[],"complete":False}
try:
 for i,command in enumerate([["node",str(C/"node_modules/typescript/bin/tsc"),"--noEmit"],["node",str(C/"node_modules/vite/bin/vite.js"),"build","--configLoader","runner"]]):
  log=E/f"candidate-1c-build-{i+1}.log";assert not log.exists()
  with log.open("w")as stream:proc=subprocess.run(command,cwd=C,stdout=stream,stderr=subprocess.STDOUT,timeout=420,env={**os.environ,"NODE_ENV":"production","DOTENV_CONFIG_PATH":str(W/"no-dotenv-file")})
  build["commands"].append({"argv":command,"exit":proc.returncode,"log":str(log.relative_to(R))})
  if proc.returncode:raise RuntimeError("Retained candidate1c build failure: "+str(log))
 build["distEntry"]=(C/"dist/index.html").read_text()
 build["distFiles"]=[{"path":str(p.relative_to(C/"dist")),"bytes":p.stat().st_size}for p in sorted((C/"dist").rglob("*"))if p.is_file()]
 build["complete"]=True
finally:
 build["dfAfter"]=subprocess.check_output(["df","-P","/"],text=True)
 (E/"candidate-1c-build.json").write_text(json.dumps(build,ensure_ascii=False,indent=2)+"\n")
 print(json.dumps({"complete":build["complete"],"commands":build["commands"],"distEntry":build.get("distEntry"),"dfAfter":build["dfAfter"]},ensure_ascii=False))
