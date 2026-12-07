#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
import json,os,shutil,difflib,subprocess
R=Path("/home/nvidia/ping/productive-ui");D=R/"docs/reviews/v08/kanso-evolution-198";E=R/"evidence/v08/kanso-evolution-198";W=R/".artifacts/kanso-evolution-198"
A=W/"source-candidate-1a";C=W/"source-candidate-1b";B=W/"source-baseline";O=E/"source-candidate-1b"
assert not C.exists() and not O.exists()
diagnosis=json.loads((E/"candidate-1a-capture-diagnosis/verification.json").read_text())
assert diagnosis["complete"] and all(sample["text"]==""for sample in diagnosis["samples"])
rows=diagnosis["finalDurableCaptureRowsWithOriginalComparison"]
assert any(row.get("data",{}).get("text")==diagnosis["originalPendingObject"][0]["data"]["text"]for row in rows)
df=subprocess.check_output(["df","-P","/"],text=True);assert int(df.splitlines()[1].split()[4][:-1])<80
C.mkdir()
for source in A.iterdir():
 target=C/source.name
 if source.name=="dist":continue
 if source.is_symlink():target.symlink_to(os.readlink(source),target_is_directory=source.is_dir())
 elif source.is_dir():shutil.copytree(source,target,copy_function=os.link,symlinks=True)
 else:os.link(source,target)
changes=[]
def change(rel,old,new):
 path=C/rel;text=path.read_text();assert text.count(old)==1,(rel,text.count(old))
 updated=text.replace(old,new,1);path.unlink();path.write_text(updated)
 if rel not in changes:changes.append(rel)
change("src/lib/captureDraft.ts",
 'at: number; owner: string; ownerRegistered: boolean };',
 'at: number; owner: string; ownerRegistered: boolean; clientId?: string };')
change("src/lib/captureDraft.ts",
 '  private ownerRegistered = true;\n',
 '  private ownerRegistered = true;\n  private clientId?: string;\n')
change("src/lib/captureDraft.ts",
 '''  async recover(): Promise<T | undefined> {
    const db = await openDraftDatabase();''',
 '''  async recover(): Promise<T | undefined> {
    let clients: { current: string; active: string[] } | undefined;
    try {
      if (navigator.serviceWorker?.controller) {
        const response = await fetch("/__capture/clients", { cache: "no-store" });
        if (response.headers.get("Content-Type")?.includes("application/json")) clients = await response.json();
      }
    } catch { /* Existing owner records still apply before the offline worker is ready. */ }
    this.clientId = clients?.current;
    const db = await openDraftDatabase();''')
change("src/lib/captureDraft.ts",
 '    const available = rows.filter(ownsDraft);',
 '''    const available = rows.filter(entry => ownsDraft(entry) || Boolean(clients &&
      (entry.clientId ? !clients.active.includes(entry.clientId)
        : clients.active.every(id => id === clients.current))));''')
change("src/lib/captureDraft.ts",
 '    store.put({ ...entry, owner: draftOwner, ownerRegistered: this.ownerRegistered });',
 '    store.put({ ...entry, owner: draftOwner, ownerRegistered: this.ownerRegistered, clientId: this.clientId });')
change("src/lib/captureDraft.ts",
 '        store.put({ key: this.key, prefix: this.prefix, data, at: Date.now(), owner: draftOwner, ownerRegistered: this.ownerRegistered });',
 '        store.put({ key: this.key, prefix: this.prefix, data, at: Date.now(), owner: draftOwner, ownerRegistered: this.ownerRegistered, clientId: this.clientId });')
change("public/sw.js",
 '''  // Large imports must outlive a service worker fetch event.''',
 '''  if (url.origin === self.location.origin && url.pathname === "/__capture/clients" && request.method === "GET") {
    event.respondWith(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(clients =>
      new Response(JSON.stringify({ current: event.clientId, active: clients.map(client => client.id) }), {
        headers: { "Content-Type": "application/json" },
      })));
    return;
  }
  // Large imports must outlive a service worker fetch event.''')
for rel in changes:
 assert (C/rel).read_bytes()==(E/"owner-liveness-proposal"/rel).read_bytes(),rel
paths=[item["path"]for item in json.loads((E/"candidate-1a-source-manifest.json").read_text())["changes"]]
if "src/lib/captureDraft.ts"not in paths:paths.append("src/lib/captureDraft.ts")
assert len(paths)==8,paths
manifest={"at":datetime.now(timezone.utc).isoformat(),"candidate":str(C.relative_to(R)),"base":"current E2 baseline + retained candidate1a","reason":"Observed full Chrome closure leaves stale quick-capture owner marker; complete original draft remains in existing IDB","changedFrom1a":changes,"files":[],"actualWrites":False,"nativeFormatChange":False,"newStores":False,"dfBefore":df}
patch=[];O.mkdir()
for rel in paths:
 source=C/rel;dest=O/rel;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(source.read_bytes())
 before=E/"source-before"/rel
 if not before.exists()and rel!="src/lib/localCapture.ts":
  baseline=B/rel
  if rel=="public/sw.js":baseline=E/"offline-model/public/sw.js"
  assert baseline.is_file(),rel;before.parent.mkdir(parents=True,exist_ok=True);before.write_bytes(baseline.read_bytes())
 old=before.read_text()if before.exists()else""
 patch.extend(difflib.unified_diff(old.splitlines(True),source.read_text().splitlines(True),fromfile="a/"+rel,tofile="b/"+rel))
 manifest["files"].append({"path":rel,"beforeBytes":len(old.encode()),"afterBytes":source.stat().st_size,"preimage":str(before.relative_to(R))if before.exists()else None,"postimage":str(dest.relative_to(R))})
(D/"candidate-1b.patch").write_text("".join(patch))
(E/"candidate-1b-source-manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
build={"at":datetime.now(timezone.utc).isoformat(),"commands":[],"complete":False}
commands=[["node",str(C/"node_modules/typescript/bin/tsc"),"--noEmit"],["node",str(C/"node_modules/vite/bin/vite.js"),"build","--configLoader","runner"]]
try:
 for i,command in enumerate(commands):
  log=E/f"candidate-1b-build-{i+1}.log";assert not log.exists()
  with log.open("w")as stream:proc=subprocess.run(command,cwd=C,stdout=stream,stderr=subprocess.STDOUT,timeout=420,env={**os.environ,"NODE_ENV":"production","DOTENV_CONFIG_PATH":str(W/"no-dotenv-file")})
  build["commands"].append({"argv":command,"exit":proc.returncode,"log":str(log.relative_to(R))})
  if proc.returncode:raise RuntimeError("Retained candidate1b build failure: "+str(log))
 build["distEntry"]=(C/"dist/index.html").read_text()
 build["distFiles"]=[{"path":str(path.relative_to(C/"dist")),"bytes":path.stat().st_size}for path in sorted((C/"dist").rglob("*"))if path.is_file()]
 build["complete"]=True
finally:
 build["dfAfter"]=subprocess.check_output(["df","-P","/"],text=True)
 (E/"candidate-1b-build.json").write_text(json.dumps(build,ensure_ascii=False,indent=2)+"\n")
 print(json.dumps({"complete":build["complete"],"changedFrom1a":changes,"manifestFiles":len(paths),"commands":build["commands"],"distEntry":build.get("distEntry"),"dfAfter":build["dfAfter"]},ensure_ascii=False))
