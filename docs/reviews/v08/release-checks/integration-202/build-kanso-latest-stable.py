#!/usr/bin/env python3
"""Build the resolved frontend on current actual source; actual Kanso is read-only."""
from pathlib import Path
from datetime import datetime,timezone
import json,os,re,subprocess,difflib
R=Path("/home/nvidia/ping/productive-ui");A=Path("/home/nvidia/ping/kanso")
D198=R/"docs/reviews/v08/kanso-evolution-198";E198=R/"evidence/v08/kanso-evolution-198";B=R/".artifacts/kanso-evolution-198/source-baseline"
W=R/".artifacts/release-integration-202";C=W/"kanso-source-latest-stable";DIST=W/"kanso-dist-latest-stable"
O=R/"evidence/v08/release-checks/integration-202/kanso/latest-stable-source-build"
assert not C.exists()and not DIST.exists()and not O.exists()
C.mkdir(parents=True);O.mkdir(parents=True)
result={"at":datetime.now(timezone.utc).isoformat(),"complete":False,"actualWrites":False,"gitActions":False,"sourceRoot":str(C.relative_to(R)),"distRoot":str(DIST.relative_to(R)),"capturedFiles":[],"changedFiles":[],"commands":[]}
captured={};edges=[]
def capacity():
 text=subprocess.check_output(["df","-P","/"],text=True);assert int(text.splitlines()[1].split()[4][:-1])<80;return text
def capture(rel):
 rel=Path(rel);source=A/rel;destination=O/"source-before"/rel
 if str(rel)in captured:return
 assert source.is_file()and source.resolve().is_relative_to(A),str(source)
 raw=source.read_bytes();destination.parent.mkdir(parents=True,exist_ok=True);destination.write_bytes(raw)
 target=C/rel;target.parent.mkdir(parents=True,exist_ok=True);os.link(destination,target)
 captured[str(rel)]=raw
 baseline=B/rel
 comparable=not str(rel).startswith("public/")and baseline.is_file()
 state="unchanged"if comparable and baseline.read_bytes()==raw else("changed"if comparable else"added-or-not-captured-in-E2")
 if str(rel)=="public/sw.js":
  prior=E198/"source-before/public/sw.js";state="unchanged"if prior.read_bytes()==raw else"changed"
 result["capturedFiles"].append({"path":str(rel),"bytes":len(raw),"preimage":str(destination.relative_to(R)),"relativeToCapturedE2":state})
try:
 result["dfBefore"]=capacity()
 merged=json.loads((R/"evidence/v08/release-checks/integration-202/kanso/latest-stable-merge/verification.json").read_text());assert merged["complete"]and len(merged["files"])==8
 for row in merged["files"]:
  target=A/row["path"];original=R/row["preimage"]
  assert (target.read_bytes()if target.is_file()else b"")==original.read_bytes(),row["path"]
 for directory in("src","public","shared"):
  for file in sorted((A/directory).rglob("*")):
   if file.is_file():capture(file.relative_to(A))
 for rel in("AGENTS.md","package.json","package-lock.json","tsconfig.json","vite.config.ts","index.html"):
  capture(rel)
 for rel in("scripts/excalidraw-locale.mjs","scripts/excalidraw-history.mjs","scripts/excalidraw-keyboard.mjs"):
  capture(rel)
 # Capture only frontend-imported relative server/script modules and their declarations.
 imports=re.compile(r"""(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)["']([^"']+)["']""")
 pending=list(captured);seen=set()
 while pending:
  rel=pending.pop()
  if rel in seen:continue
  seen.add(rel);source=A/rel
  if source.suffix not in(".ts",".tsx",".js",".jsx",".mjs",".cjs"):continue
  for spec in imports.findall(captured[rel].decode()):
   if not spec.startswith("."):continue
   target=(source.parent/spec).resolve()
   if not target.is_relative_to(A):continue
   target_rel=target.relative_to(A)
   if target_rel.parts[0]not in("server","scripts","shared"):continue
   if not target.is_file():
    options=[Path(str(target)+suffix)for suffix in(".ts",".tsx",".js",".mjs",".json")]
    options += [target/("index"+suffix)for suffix in(".ts",".tsx",".js",".mjs")]
    target=next((p for p in options if p.is_file()),target)
   assert target.is_file(),str(target)
   target_rel=target.relative_to(A)
   edges.append({"from":rel,"import":spec,"to":str(target_rel)})
   if str(target_rel)not in captured:capture(target_rel);pending.append(str(target_rel))
   for suffix in(".d.mts",".d.ts"):
    declaration=target.with_suffix(suffix)
    if declaration.is_file():capture(declaration.relative_to(A))
 # Include declarations accompanying the already captured shared modules as well.
 for rel in list(captured):
  source=A/rel
  if source.suffix in(".mjs",".js"):
   for suffix in(".d.mts",".d.ts"):
    declaration=source.with_suffix(suffix)
    if declaration.is_file():capture(declaration.relative_to(A))
 for rel,raw in captured.items():assert(A/rel).read_bytes()==raw,rel
 result["fullCurrentSourceCapturedBytes"]=sum(len(raw)for raw in captured.values())
 result["importEdges"]=edges
 (C/"node_modules").symlink_to(A/"node_modules",target_is_directory=True)
 result["sharedDependencies"]=str(A/"node_modules")
 patches=[]
 for row in merged["files"]:
  rel=row["path"];post=(R/row["postimage"]).read_bytes();before=captured.get(rel,b"")
  assert before==(R/row["preimage"]).read_bytes(),rel
  target=C/rel
  if target.exists():target.unlink()
  target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(post)
  evidence=O/"source-after"/rel;evidence.parent.mkdir(parents=True,exist_ok=True);evidence.write_bytes(post)
  patches.append("".join(difflib.unified_diff(before.decode().splitlines(True),post.decode().splitlines(True),fromfile="actual-current/"+rel,tofile="merged-current/"+rel)))
  result["changedFiles"].append({"path":rel,"beforeBytes":len(before),"afterBytes":len(post),"preimage":str((O/"source-before"/rel).relative_to(R))if rel in captured else None,"postimage":str(evidence.relative_to(R)),"matches202LatestMergeBytes":True})
 scoped={row["path"]for row in merged["files"]}
 result["concurrentCurrentChangesOutsideEight"]=[row for row in result["capturedFiles"]if row["path"]not in scoped and row["relativeToCapturedE2"]!="unchanged"]
 result["capturedE2SourceFilesNoLongerCurrent"]=[str(file.relative_to(B))for directory in("src","shared")for file in sorted((B/directory).rglob("*"))if file.is_file()and not(A/file.relative_to(B)).is_file()]
 (O/"resolved-vs-current.patch").write_text("".join(patches))
 (O/"source-manifest-before-build.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
 env={**os.environ,"NODE_ENV":"production","DOTENV_CONFIG_PATH":str(W/"kanso-no-dotenv-file")}
 commands=[
  ["node",str(C/"node_modules/typescript/bin/tsc"),"--noEmit"],
  ["node",str(C/"node_modules/vite/bin/vite.js"),"build","--configLoader","runner","--outDir",str(DIST)],
 ]
 for i,command in enumerate(commands,1):
  log=O/("build-"+str(i)+".log")
  with log.open("w")as output:process=subprocess.run(command,cwd=C,stdout=output,stderr=subprocess.STDOUT,env=env,timeout=420)
  result["commands"].append({"argv":command,"exit":process.returncode,"log":str(log.relative_to(R))})
  assert process.returncode==0,(i,process.returncode,str(log))
 result["distEntry"]=(DIST/"index.html").read_text()
 result["distFiles"]=[{"path":str(file.relative_to(DIST)),"bytes":file.stat().st_size}for file in sorted(DIST.rglob("*"))if file.is_file()]
 result["currentSourceChangedAfterCapture"]=[rel for rel,raw in captured.items()if not(A/rel).is_file()or(A/rel).read_bytes()!=raw]
 for row in merged["files"]:
  if row["path"]not in captured and(A/row["path"]).exists():result["currentSourceChangedAfterCapture"].append(row["path"])
 result["actualUnchangedDuringBuild"]=not result["currentSourceChangedAfterCapture"]
 result["complete"]=True
finally:
 result["dfAfter"]=capacity()
 (O/"verification.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
 print(json.dumps({key:value for key,value in result.items()if key not in("capturedFiles","distFiles","importEdges","concurrentCurrentChangesOutsideEight")},ensure_ascii=False))
