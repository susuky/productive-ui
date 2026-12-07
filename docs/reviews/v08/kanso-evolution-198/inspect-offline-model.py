from pathlib import Path
import json, subprocess
R=Path("/home/nvidia/ping/productive-ui");K=Path("/home/nvidia/ping/kanso")
E=R/"evidence/v08/kanso-evolution-198";B=R/".artifacts/kanso-evolution-198/source-baseline";O=E/"offline-model"
O.mkdir(exist_ok=False)
files=["server/store.mjs","server/transfer.mjs","server/attachments.mjs","src/sw.ts","public/sw.js"]
copied=[];missing=[]
for rel in files:
 p=K/rel
 if not p.is_file():missing.append(rel);continue
 q=O/rel;q.parent.mkdir(parents=True,exist_ok=True);q.write_bytes(p.read_bytes());copied.append({"path":rel,"bytes":p.stat().st_size})
app=(B/"src/App.tsx").read_text().splitlines()
need=["function addLocalNote","function syncLocal","localNotes()","forgetLocalNote","flushTitle","setPendingEdit(","localFailed","syncFailed","failed={","localPending={"]
ranges=[]
for i,line in enumerate(app):
 if any(s in line for s in need):
  lo=max(0,i-12);hi=min(len(app),i+85)
  if ranges and lo<=ranges[-1][1]:ranges[-1][1]=max(ranges[-1][1],hi)
  else:ranges.append([lo,hi])
(O/"app-local-sync-sections.txt").write_text("\n\n".join("\n".join(f"{j+1}: {app[j]}" for j in range(a,b)) for a,b in ranges))
commands=[
 ["rg","-n","runsBefore|priority:|defaultType","node_modules/@blocknote/core/src","node_modules/@blocknote/react/src"],
 ["rg","-n","capture_id|files.*capture|/capture|attachments|attachmentId","server/transfer.mjs"],
 ["rg","-n","localNotes|attachments|caches.match|fetch","src/sw.ts","public/sw.js","vite.config.ts"],
]
logs=[]
for i,c in enumerate(commands):
 p=subprocess.run(c,cwd=K,text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT);q=O/f"search-{i+1}.txt";q.write_text(p.stdout);logs.append({"command":c,"exit":p.returncode,"path":str(q.relative_to(R))})
receipt={"copied":copied,"missing":missing,"searches":logs,"actualMutation":False}
(E/"offline-model-receipt.json").write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+"\n")
print(json.dumps(receipt,ensure_ascii=False))
