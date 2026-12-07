from pathlib import Path
import json, subprocess
R=Path("/home/nvidia/ping/productive-ui");K=Path("/home/nvidia/ping/kanso");E=R/"evidence/v08/kanso-evolution-198/offline-model"
out=[]
for rel in ["server/workspace-backup.mjs","shared/editor-schema.mjs","shared/capture-text.mjs"]:
 p=K/rel;q=E/rel;q.parent.mkdir(parents=True,exist_ok=True);assert not q.exists();q.write_bytes(p.read_bytes());out.append({"source":rel,"bytes":p.stat().st_size})
cmd=["rg","-n","--no-ignore","runsBefore|priority:|defaultType","node_modules/@blocknote/core/src","node_modules/@blocknote/react/src","node_modules/@blocknote/core/types"]
p=subprocess.run(cmd,cwd=K,text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
(E/"blocknote-order-primary.txt").write_text(p.stdout)
paths=subprocess.run(["rg","--files","--no-ignore","node_modules/@blocknote/core"],cwd=K,text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
(E/"blocknote-primary-paths.txt").write_text(paths.stdout)
source=(K/"server/workspace-backup.mjs").read_text().splitlines()
need=["function restoreWorkspaceBackup","manifest.version","manifest.format","manifest.attachments","manifest.notes","documents/","imported","existing","yjs_state"]
ranges=[]
for i,line in enumerate(source):
 if any(s in line for s in need):
  lo=max(0,i-8);hi=min(len(source),i+35)
  if ranges and lo<=ranges[-1][1]:ranges[-1][1]=max(ranges[-1][1],hi)
  else:ranges.append([lo,hi])
(E/"native-restore-sections.txt").write_text("\n\n".join("\n".join(f"{j+1}: {source[j]}" for j in range(a,b)) for a,b in ranges))
print(json.dumps({"copied":out,"orderSearchExit":p.returncode,"actualMutation":False},ensure_ascii=False))
