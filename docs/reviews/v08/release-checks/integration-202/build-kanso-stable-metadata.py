#!/usr/bin/env python3
"""Keep unsynced metadata time at the edit, then rebuild the captured current frontend."""
from pathlib import Path
from datetime import datetime,timezone
import json,os,shutil,subprocess,difflib
R=Path("/home/nvidia/ping/productive-ui");A=Path("/home/nvidia/ping/kanso")
W=R/".artifacts/release-integration-202";D=R/"docs/reviews/v08/release-checks/integration-202";E=R/"evidence/v08/release-checks/integration-202"
OLD=W/"kanso-source-current";S=W/"kanso-source-stable-time";B=W/"kanso-dist-stable-time";O=E/"kanso/stable-edit-time-build"
assert not S.exists() and not B.exists() and not O.exists()
disk=subprocess.check_output(["df","-P","/"],text=True);assert int(disk.splitlines()[1].split()[4].strip("%"))<80
O.mkdir(parents=True);shutil.copytree(OLD,S,symlinks=True,copy_function=os.link)
I=json.loads((E/"kanso/current-source-build/verification.json").read_text())
assert I["complete"]
I.update(at=datetime.now(timezone.utc).isoformat(),complete=False,sourceRoot=str(S.relative_to(R)),distRoot=str(B.relative_to(R)),commands=[],dfBefore=disk)
I["priorBuild"]="evidence/v08/release-checks/integration-202/kanso/current-source-build/verification.json"
patches=[]
def edit(rel,replacements):
 target=S/rel;before=target.read_text();after=before
 for old,new in replacements:
  assert after.count(old)==1,(rel,old)
  after=after.replace(old,new)
 pre=O/"source-prior-candidate"/rel;pre.parent.mkdir(parents=True,exist_ok=True);pre.write_text(before)
 target.unlink();target.write_text(after)
 patches.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile="prior-candidate/"+rel,tofile="stable-edit-time/"+rel))
edit("src/App.tsx",[
 ('  function persistMetadataDraft(id: string, patch: Partial<Note>) {\n    const drafts = readMetadataDrafts();','  function persistMetadataDraft(id: string, patch: Partial<Note>) {\n    // Preserve the edit time through offline exports and retries.\n    patch = { ...patch, updated_at: patch.updated_at || new Date().toISOString() };\n    const drafts = readMetadataDrafts();'),
 ('    if (local) rememberLocalNote({ ...local, ...patch, updated_at: new Date().toISOString() });','    if (local) rememberLocalNote({ ...local, ...patch });\n    return patch;'),
 ('      if (Object.keys(remaining).length) drafts.set(id, remaining);','      if (Object.keys(remaining).some(key => key !== "updated_at")) drafts.set(id, remaining);'),
 ('    try { persistMetadataDraft(id, patch); }','    try { patch = persistMetadataDraft(id, patch); }'),
])
edit("src/lib/offlineWorkspace.ts",[
 ('note.updated_at = new Date(changedAt.get(note.id) || Date.now()).toISOString();','note.updated_at = new Date(Math.max(changedAt.get(note.id) || 0, Date.parse(note.updated_at))).toISOString();'),
 ('note.updated_at = patch.updated_at || new Date().toISOString();','note.updated_at = patch.updated_at || note.updated_at;'),
])
(O/"stable-edit-time.patch").write_text("".join(patches))
for row in I["changedFiles"]:
 rel=row["path"];post=O/"source-after"/rel;post.parent.mkdir(parents=True,exist_ok=True);post.write_bytes((S/rel).read_bytes())
 row["postimage"]=str(post.relative_to(R));row["afterBytes"]=post.stat().st_size
 row["matches198ResolvedBytes"]=post.read_bytes()==(OLD/rel).read_bytes()
I["stableEditTimeChangedFiles"]=["src/App.tsx","src/lib/offlineWorkspace.ts"]
def current_changed():
 changed=[row["path"]for row in I["capturedFiles"]if not(A/row["path"]).is_file()or(A/row["path"]).read_bytes()!=(R/row["preimage"]).read_bytes()]
 for row in I["changedFiles"]:
  if row["preimage"]is None and(A/row["path"]).exists():changed.append(row["path"])
 return changed
try:
 assert not current_changed(),current_changed()
 env={**os.environ,"NODE_ENV":"production","DOTENV_CONFIG_PATH":str(W/"kanso-no-dotenv-file")}
 for n,argv in enumerate([["node",str(S/"node_modules/typescript/bin/tsc"),"--noEmit"],["node",str(S/"node_modules/vite/bin/vite.js"),"build","--configLoader","runner","--outDir",str(B)]],1):
  log=O/("build-"+str(n)+".log")
  with log.open("w") as output:p=subprocess.run(argv,cwd=S,env=env,stdout=output,stderr=subprocess.STDOUT,timeout=420)
  I["commands"].append({"argv":argv,"exit":p.returncode,"log":str(log.relative_to(R))})
  assert p.returncode==0,(n,p.returncode)
 I["distEntry"]=(B/"index.html").read_text()
 I["distFiles"]=[{"path":str(f.relative_to(B)),"bytes":f.stat().st_size}for f in sorted(B.rglob("*"))if f.is_file()]
 I["currentSourceChangedAfterCapture"]=current_changed()
 I["actualUnchangedDuringBuild"]=not I["currentSourceChangedAfterCapture"];assert I["actualUnchangedDuringBuild"]
 I["complete"]=True
finally:
 I["dfAfter"]=subprocess.check_output(["df","-P","/"],text=True)
 (O/"verification.json").write_text(json.dumps(I,ensure_ascii=False,indent=2)+"\n")
 print(json.dumps({k:I.get(k)for k in["complete","commands","distEntry","actualUnchangedDuringBuild","currentSourceChangedAfterCapture","dfAfter"]},ensure_ascii=False))
