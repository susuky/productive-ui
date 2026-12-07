#!/usr/bin/env python3
from pathlib import Path
import json, shutil, subprocess, difflib
from datetime import datetime, timezone
R=Path("/home/nvidia/ping/productive-ui");D=R/"docs/reviews/v08/kanso-evolution-198";E=R/"evidence/v08/kanso-evolution-198";W=R/".artifacts/kanso-evolution-198"
B=W/"source-baseline";C=W/"source-candidate-1a";K=Path("/home/nvidia/ping/kanso")
df=subprocess.check_output(["df","-P","/"],text=True);assert int(df.splitlines()[1].split()[4][:-1])<80
qualified=json.loads((E/"baseline-native-qualified/verification.json").read_text())
focused=json.loads((E/"baseline-focused-continuation/verification.json").read_text())
assert qualified["complete"] and focused["complete"]
assert qualified["findings"]["offlineOriginalAttachmentCapture"]["saveDisabled"]
assert focused["clear"]["afterReload"]["emptyTargets"]==1
assert focused["offlineTitle"]["afterReloadStatus"][0]["state"]=="sync-error"
assert not C.exists()
C.mkdir()
for p in B.iterdir():
 q=C/p.name
 if p.name=="node_modules":q.symlink_to(p.resolve(),target_is_directory=True)
 elif p.name=="public":
  q.mkdir()
  for item in p.iterdir():
   dest=q/item.name
   if item.name=="sw.js":dest.write_bytes(item.read_bytes())
   else:dest.symlink_to(item.resolve(),target_is_directory=item.is_dir())
 elif p.is_dir():shutil.copytree(p,q)
 else:shutil.copyfile(p,q)
changes=[]
def change(rel,old,new):
 p=C/rel;before=p.read_text();assert before.count(old)==1,(rel,"anchor",before.count(old))
 p.write_text(before.replace(old,new,1))
 if rel not in changes:changes.append(rel)
change("src/components/EditorRichContent.tsx",'      runsBefore: ["paragraph"],\n',"")
change("src/components/SaveStatus.tsx",'    : failed || sync === "error" ? "sync-error"','    : (failed && sync !== "offline") || sync === "error" ? "sync-error"')
change("src/lib/localNotes.ts","export type LocalNote = Note & { attachToParent?: boolean;","export type LocalNote = Note & { localAttachments?: true; attachToParent?: boolean;")
change("src/App.tsx",'import { splitCaptureText, captureTextBlocks } from "../shared/capture-text.mjs";','import { splitCaptureText, captureTextBlocks } from "../shared/capture-text.mjs";\nimport { prepareLocalCapture, syncLocalCaptureNote } from "./lib/localCapture";')
change("src/App.tsx",'''          const result = await api<Note>("/notes", {
            method: "POST",
            body: JSON.stringify({ ...note, ...failedSaves.current.get(id), yjs_state: snapshot }),
          });''','''          const result = note.localAttachments
            ? await syncLocalCaptureNote(note, snapshot, failedSaves.current.get(id))
            : await api<Note>("/notes", {
              method: "POST",
              body: JSON.stringify({ ...note, ...failedSaves.current.get(id), yjs_state: snapshot }),
            });''')
change("src/App.tsx",'''    const linkOnly = captureWebPage && (bookmark || !navigator.onLine);
    // Ordinary text and bookmarks use the same offline creation queue as a new note.
    const local = linkOnly || !captureWebPage && !captureFiles.length &&
      (!navigator.onLine || (!shareDraft && location.pathname !== "/capture"));''','''    const linkOnly = captureWebPage && (bookmark || !navigator.onLine && !captureFiles.length);
    const local = linkOnly || !navigator.onLine || !captureWebPage && !captureFiles.length &&
      !shareDraft && location.pathname !== "/capture";''')
change("src/App.tsx",'''        savedNote.excerpt = text.trim().slice(0, 240);
        await addLocalNote(savedNote);''','''        savedNote.excerpt = text.trim().slice(0, 240);
        if (captureFiles.length) savedNote = await prepareLocalCapture(savedNote, captureFiles);
        await addLocalNote(savedNote);''')
change("src/App.tsx",'''                !isComposingKey(e.nativeEvent) &&
                (online || !captureFiles.length)''','''                !isComposingKey(e.nativeEvent)''')
change("src/App.tsx",'''          {!online && captureFiles.length > 0 && <p className="capture-notice" role="status">連線後即可儲存附件。</p>}
''',"")
change("src/App.tsx",'disabled={captureBusy || (!captureText.trim() && !captureFiles.length) || (!online && captureFiles.length > 0)}','disabled={captureBusy || (!captureText.trim() && !captureFiles.length)}')
change("src/lib/offlineWorkspace.ts",'import { localNotes } from "./localNotes";','import { localNotes } from "./localNotes";\nimport { appendLocalCaptureFiles } from "./localCapture";')
change("src/lib/offlineWorkspace.ts",'const { attachToParent: _attach, graphLink: _link, ...note } = local;','const { attachToParent: _attach, graphLink: _link, localAttachments: _files, ...note } = local;')
change("src/lib/offlineWorkspace.ts",'  const attachmentIds = new Set(manifest.attachments.map(file => file.id));','  await appendLocalCaptureFiles(entries, manifest);\n  const attachmentIds = new Set(manifest.attachments.map(file => file.id));')
change("public/sw.js",'''      if (await locked) return authRequired();
      const cacheable = request.method === "GET"''','''      if (await locked) return authRequired();
      if (request.method === "GET" && url.pathname.startsWith("/attachments/")) {
        const local = await (await caches.open(OFFLINE_CACHE)).match(request);
        if (local?.headers.get("X-Kanso-Local-Attachment") === "1") return local;
      }
      const cacheable = request.method === "GET"''')
newFile=C/"src/lib/localCapture.ts";newFile.write_bytes((D/"candidate-localCapture.ts").read_bytes());changes.append("src/lib/localCapture.ts")
patch=[]
manifest=[]
for rel in changes:
 p=C/rel;before=B/rel
 pre=E/"source-before"/rel;post=E/"source-candidate-1a"/rel
 post.parent.mkdir(parents=True,exist_ok=True);post.write_bytes(p.read_bytes())
 if before.exists():
  assert before.read_bytes()==(K/rel).read_bytes(),("actual changed since baseline",rel)
  pre.parent.mkdir(parents=True,exist_ok=True);pre.write_bytes(before.read_bytes())
 a=before.read_text().splitlines(keepends=True) if before.exists() else []
 b=p.read_text().splitlines(keepends=True)
 patch.extend(difflib.unified_diff(a,b,fromfile="a/"+rel if before.exists() else "/dev/null",tofile="b/"+rel))
 manifest.append({"path":rel,"beforeBytes":before.stat().st_size if before.exists() else None,"afterBytes":p.stat().st_size,"preimage":str(pre.relative_to(R)) if before.exists() else None,"postimage":str(post.relative_to(R))})
(D/"candidate-1a.patch").write_text("".join(patch))
receipt={"at":datetime.now(timezone.utc).isoformat(),"candidate":str(C.relative_to(R)),"changes":manifest,"actualSourceUnchanged":True,"df":df}
(E/"candidate-1a-source-manifest.json").write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+"\n")
print(json.dumps(receipt,ensure_ascii=False))
