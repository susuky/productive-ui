#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime, timezone
import ast, difflib, json, subprocess
R=Path("/home/nvidia/ping/productive-ui");D=R/"docs/reviews/v08/kanso-evolution-198";E=R/"evidence/v08/kanso-evolution-198";W=R/".artifacts/kanso-evolution-198";B=W/"source-baseline";C=W/"source-candidate-1a";K=Path("/home/nvidia/ping/kanso")
assert C.is_dir() and not (E/"candidate-1a-source-manifest.json").exists()
at=datetime.now(timezone.utc).isoformat()
program=ast.parse((D/"prepare-candidate-1a.py").read_text())
edits=[]
for node in program.body:
 if isinstance(node,ast.Expr) and isinstance(node.value,ast.Call) and isinstance(node.value.func,ast.Name) and node.value.func.id=="change":
  edits.append(tuple(ast.literal_eval(value) for value in node.value.args))
paths=list(dict.fromkeys(rel for rel,_,_ in edits))+["src/lib/localCapture.ts"]
# Preserve all source left by the stopped preparation, before completing the manifest.
for rel in paths:
 p=C/rel;q=E/"candidate-1a-pre-manifest-stop"/rel;q.parent.mkdir(parents=True,exist_ok=True);q.write_bytes(p.read_bytes())
frozen_sw=(E/"offline-model/public/sw.js").read_text()
dist_sw=(W/"dist-baseline/sw.js").read_text()
assert dist_sw.endswith(frozen_sw),"Frozen deployed SW differs from the read-only captured original"
before={rel:((frozen_sw if rel=="public/sw.js" else (B/rel).read_text()) if rel!="src/lib/localCapture.ts" else "") for rel in paths}
expected=dict(before)
for rel,old,new in edits:
 assert expected[rel].count(old)==1,(rel,"frozen anchor")
 expected[rel]=expected[rel].replace(old,new,1)
expected["src/lib/localCapture.ts"]=(D/"candidate-localCapture.ts").read_text()
corrections=[]
for rel in paths:
 p=C/rel
 if p.read_text()!=expected[rel]:
  assert rel=="public/sw.js",("Candidate differs from exact frozen source patch",rel)
  p.write_text(expected[rel]);corrections.append({"path":rel,"reason":"Use immutable deployed SW body rather than the live public symlink"})
actual=[];patch=[];manifest=[]
for rel in paths:
 current=K/rel
 observed=current.read_bytes() if current.is_file() else None
 baseline=before[rel].encode() if rel!="src/lib/localCapture.ts" else None
 same=observed==baseline
 actual.append({"path":rel,"at":at,"sameAsFrozenPreimage":same,"exists":observed is not None})
 if not same and observed is not None:
  q=E/"actual-source-observed-during-prepare"/rel;q.parent.mkdir(parents=True,exist_ok=True);q.write_bytes(observed)
  diff="".join(difflib.unified_diff(before[rel].splitlines(keepends=True),observed.decode().splitlines(keepends=True),fromfile="frozen-current-baseline/"+rel,tofile="actual-observed/"+rel))
  (E/"actual-source-observed-during-prepare"/(rel.replace("/","__")+".diff")).write_text(diff)
 pre=E/"source-before"/rel;post=E/"source-candidate-1a"/rel
 if baseline is not None:
  pre.parent.mkdir(parents=True,exist_ok=True)
  if pre.exists():assert pre.read_bytes()==baseline
  else:pre.write_bytes(baseline)
 post.parent.mkdir(parents=True,exist_ok=True)
 if post.exists() and post.read_text()!=expected[rel]:
  old=E/"candidate-1a-pre-manifest-stop"/("previous-postimage__"+rel.replace("/","__"));old.write_bytes(post.read_bytes())
 post.write_text(expected[rel])
 patch.extend(difflib.unified_diff(before[rel].splitlines(keepends=True),expected[rel].splitlines(keepends=True),fromfile="a/"+rel if baseline is not None else "/dev/null",tofile="b/"+rel))
 manifest.append({"path":rel,"beforeBytes":len(baseline) if baseline is not None else None,"afterBytes":len(expected[rel].encode()),"preimage":str(pre.relative_to(R)) if baseline is not None else None,"postimage":str(post.relative_to(R)),"actualSameAsFrozenPreimage":same})
(D/"candidate-1a.patch").write_text("".join(patch))
df=subprocess.check_output(["df","-P","/"],text=True);assert int(df.splitlines()[1].split()[4][:-1])<80
receipt={"at":at,"candidate":str(C.relative_to(R)),"changes":manifest,"basis":"Exact frozen current-E2 source and deployed SW body","candidateSourceMatchesFrozenPatch":True,"actualMutation":False,"actualObservations":actual,"preparationFailurePreserved":True,"ownedSWCorrections":corrections,"df":df}
(E/"candidate-1a-source-manifest.json").write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+"\n")
print(json.dumps(receipt,ensure_ascii=False))
