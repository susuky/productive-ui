#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
import json,os,shutil,difflib,subprocess
R=Path("/home/nvidia/ping/productive-ui");D=R/"docs/reviews/v08/kanso-evolution-198";E=R/"evidence/v08/kanso-evolution-198";W=R/".artifacts/kanso-evolution-198"
A=W/"source-candidate-1c";C=W/"source-candidate-1d";O=E/"source-candidate-1d"
assert not C.exists()and not O.exists()
core=json.loads((E/"candidate-1b-native/verification.json").read_text());assert core["complete"]
assert "這篇筆記尚未下載至此裝置" in (E/"candidate-1b-native/011-offline-capture-native-saved.txt").read_text()
assert core["offlineCaptureSaved"]["originalTXTDownloadExact"] and core["secondCold"]["originalTXTBytesExact"]
df=subprocess.check_output(["df","-P","/"],text=True);assert int(df.splitlines()[1].split()[4][:-1])<80
C.mkdir()
for source in A.iterdir():
 target=C/source.name
 if source.name=="dist":continue
 if source.is_symlink():target.symlink_to(os.readlink(source),target_is_directory=source.is_dir())
 elif source.is_dir():shutil.copytree(source,target,copy_function=os.link,symlinks=True)
 else:os.link(source,target)
path=C/"src/App.tsx";before=path.read_text()
old='(active.record || active.content?.pageProperties || (!hasCourseMaterial && ["document", "markdown", "html"].includes(active.kind)))'
new='(active.record || active.content?.pageProperties || (!localNote(active.id) && !hasCourseMaterial && ["document", "markdown", "html"].includes(active.kind)))'
assert before.count(old)==1
after=before.replace(old,new,1);path.unlink();path.write_text(after)
(D/"candidate-1d-from-1c.patch").write_text("".join(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile="a/src/App.tsx",tofile="b/src/App.tsx")))
paths=[item["path"]for item in json.loads((E/"candidate-1c-source-manifest.json").read_text())["files"]];assert len(paths)==8
manifest={"at":datetime.now(timezone.utc).isoformat(),"candidate":str(C.relative_to(R)),"changedFrom1c":["src/App.tsx"],"reason":"Observed false missing-local-note error came from remote RecordProperties lookup on a new pending local note without record/pageProperties; only defer that empty optional remote lookup until native sync completes","files":[],"actualWrites":False,"dfBefore":df}
O.mkdir();patch=[]
for rel in paths:
 source=C/rel;dest=O/rel;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(source.read_bytes())
 preimage=E/"source-before"/rel
 old=preimage.read_text()if preimage.exists()else""
 patch.extend(difflib.unified_diff(old.splitlines(True),source.read_text().splitlines(True),fromfile="a/"+rel,tofile="b/"+rel))
 manifest["files"].append({"path":rel,"beforeBytes":len(old.encode())if preimage.exists()else None,"afterBytes":source.stat().st_size,"preimage":str(preimage.relative_to(R))if preimage.exists()else None,"postimage":str(dest.relative_to(R))})
(D/"candidate-1d.patch").write_text("".join(patch));(E/"candidate-1d-source-manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
build={"at":datetime.now(timezone.utc).isoformat(),"commands":[],"complete":False}
try:
 for i,command in enumerate([["node",str(C/"node_modules/typescript/bin/tsc"),"--noEmit"],["node",str(C/"node_modules/vite/bin/vite.js"),"build","--configLoader","runner"]]):
  log=E/f"candidate-1d-build-{i+1}.log";assert not log.exists()
  with log.open("w")as stream:proc=subprocess.run(command,cwd=C,stdout=stream,stderr=subprocess.STDOUT,timeout=420,env={**os.environ,"NODE_ENV":"production","DOTENV_CONFIG_PATH":str(W/"no-dotenv-file")})
  build["commands"].append({"argv":command,"exit":proc.returncode,"log":str(log.relative_to(R))})
  if proc.returncode:raise RuntimeError("Retained candidate1d build failure: "+str(log))
 build["distEntry"]=(C/"dist/index.html").read_text()
 build["distFiles"]=[{"path":str(p.relative_to(C/"dist")),"bytes":p.stat().st_size}for p in sorted((C/"dist").rglob("*"))if p.is_file()]
 build["complete"]=True
finally:
 build["dfAfter"]=subprocess.check_output(["df","-P","/"],text=True)
 (E/"candidate-1d-build.json").write_text(json.dumps(build,ensure_ascii=False,indent=2)+"\n")
 print(json.dumps({"complete":build["complete"],"commands":build["commands"],"distEntry":build.get("distEntry"),"dfAfter":build["dfAfter"]},ensure_ascii=False))
