#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime, timezone
import json, difflib
R=Path("/home/nvidia/ping/productive-ui");D=R/"docs/reviews/v08/kanso-evolution-198";E=R/"evidence/v08/kanso-evolution-198";C=R/".artifacts/kanso-evolution-198/source-candidate-1a"
manifest_path=E/"candidate-1a-source-manifest.json";manifest=json.loads(manifest_path.read_text())
rel="src/lib/localCapture.ts";p=C/rel;post=E/"source-candidate-1a"/rel
before=p.read_text();assert post.read_text()==before
old='''  const sync = async () => {
    let saved: Note | undefined;'''
new='''  const sync = async () => {
    const files = await filesFor(note.id);
    let saved: Note | undefined;'''
assert before.count(old)==1
after=before.replace(old,new,1)
old='''    if (!saved) {
      const files = await filesFor(note.id);
      if (!files.length)'''
new='''    if (!saved) {
      if (!files.length)'''
assert after.count(old)==1;after=after.replace(old,new,1)
old='''    const db = await openDraftDatabase(), tx = db.transaction("drafts", "readwrite"), done = draftTransactionDone(tx);
    tx.objectStore("drafts").delete(prefix + note.id); tx.commit(); await done;'''
new='''    const cache = await caches.open(offlineCache);
    for (const file of files) {
      const response = await cache.match(urlFor(file));
      if (!response?.headers.has("X-Kanso-Local-Attachment")) continue;
      const headers = new Headers(response.headers);
      headers.delete("X-Kanso-Local-Attachment");
      await cache.put(urlFor(file), new Response(response.body, {
        status: response.status, statusText: response.statusText, headers,
      }));
    }
    const db = await openDraftDatabase(), tx = db.transaction("drafts", "readwrite"), done = draftTransactionDone(tx);
    tx.objectStore("drafts").delete(prefix + note.id); tx.commit(); await done;'''
assert after.count(old)==1;after=after.replace(old,new,1)
archive=E/"candidate-1a-before-cache-lifecycle";archive.mkdir()
(archive/"localCapture.ts").write_text(before)
(archive/"source-manifest.json").write_bytes(manifest_path.read_bytes())
(archive/"candidate.patch").write_bytes((D/"candidate-1a.patch").read_bytes())
p.write_text(after);post.write_text(after)
patch=[]
for entry in manifest["changes"]:
 path=entry["path"];a=(R/entry["preimage"]).read_text() if entry["preimage"] else "";b=(C/path).read_text()
 patch.extend(difflib.unified_diff(a.splitlines(keepends=True),b.splitlines(keepends=True),fromfile="a/"+path if entry["preimage"] else "/dev/null",tofile="b/"+path))
 entry["afterBytes"]=len(b.encode())
manifest["cacheLifecycleAdjustment"]={"at":datetime.now(timezone.utc).isoformat(),"scope":rel,"priorSource":str((archive/"localCapture.ts").relative_to(R)),"behavior":"After native import and destination metadata PATCH succeed, preserve cached response body and headers except local-only marker; then acknowledge the existing IDB pending entry."}
manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
(D/"candidate-1a.patch").write_text("".join(patch))
receipt={"complete":True,"path":rel,"beforeBytes":len(before.encode()),"afterBytes":len(after.encode()),"actualMutation":False,"at":manifest["cacheLifecycleAdjustment"]["at"]}
(E/"candidate-1a-cache-lifecycle.json").write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+"\n")
print(json.dumps(receipt,ensure_ascii=False))
