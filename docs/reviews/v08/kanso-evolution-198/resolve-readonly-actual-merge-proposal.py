#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
import json,re,difflib
R=Path("/home/nvidia/ping/productive-ui");A=Path("/home/nvidia/ping/kanso")
E=R/"evidence/v08/kanso-evolution-198";W=R/".artifacts/kanso-evolution-198"
O=E/"actual-source-merge-proposal";F=E/"actual-source-merge-resolved";P=W/"source-merge-proposal"
F.mkdir(exist_ok=False)
result={"at":datetime.now(timezone.utc).isoformat(),"complete":False,"actualWrites":False,"gitActions":False,"files":[]}
def one(value,old,new):
 assert value.count(old)==1,(old,value.count(old))
 return value.replace(old,new,1)
try:
 receipt=json.loads((O/"verification.json").read_text())
 assert receipt["complete"]and receipt["conflictingPaths"]==["src/App.tsx"]
 current=(O/"current/src/App.tsx").read_text()
 proposal=(O/"proposal/src/App.tsx").read_text()
 blocks=list(re.finditer(r"^<<<<<<< [^\n]+\n(.*?)^\|\|\|\|\|\|\| [^\n]+\n(.*?)^=======\n(.*?)^>>>>>>> [^\n]+\n",proposal,re.M|re.S))
 assert len(blocks)==2
 resolved=proposal
 for match in reversed(blocks):
  ours,base,candidate=match.groups()
  if "RecordProperties note={active}"in ours:
   old='(!hasCourseMaterial && ["document", "markdown", "html"].includes(active.kind))'
   new='(!localNote(active.id) && !hasCourseMaterial && ["document", "markdown", "html"].includes(active.kind))'
   assert candidate==one(base,old,new)
   assert 'label={uiText("資料列欄位")}'in ours
   replacement=one(ours,old,new)
  else:
   assert 'uiText("連線後即可儲存附件。")'in ours and 'role="status">連線後即可儲存附件。</p>'in base
   assert candidate==""
   replacement=""
  resolved=resolved[:match.start()]+replacement+resolved[match.end():]
 assert not re.search(r"^(<<<<<<<|\|\|\|\|\|\|\||=======|>>>>>>>)",resolved,re.M)
 expected=current
 changes=[
 ('import { splitCaptureText, captureTextBlocks } from "../shared/capture-text.mjs";\n','import { splitCaptureText, captureTextBlocks } from "../shared/capture-text.mjs";\nimport { prepareLocalCapture, syncLocalCaptureNote } from "./lib/localCapture";\n'),
 ('          const result = await api<Note>("/notes", {\n            method: "POST",\n            body: JSON.stringify({ ...note, ...failedSaves.current.get(id), yjs_state: snapshot }),\n          });','          const result = note.localAttachments\n            ? await syncLocalCaptureNote(note, snapshot, failedSaves.current.get(id))\n            : await api<Note>("/notes", {\n              method: "POST",\n              body: JSON.stringify({ ...note, ...failedSaves.current.get(id), yjs_state: snapshot }),\n            });'),
 ('    const linkOnly = captureWebPage && (bookmark || !navigator.onLine);\n    // Ordinary text and bookmarks use the same offline creation queue as a new note.\n    const local = linkOnly || !captureWebPage && !captureFiles.length &&\n      (!navigator.onLine || (!shareDraft && location.pathname !== "/capture"));','    const linkOnly = captureWebPage && (bookmark || !navigator.onLine && !captureFiles.length);\n    const local = linkOnly || !navigator.onLine || !captureWebPage && !captureFiles.length &&\n      !shareDraft && location.pathname !== "/capture";'),
 ('        savedNote.excerpt = text.trim().slice(0, 240);\n        await addLocalNote(savedNote);','        savedNote.excerpt = text.trim().slice(0, 240);\n        if (captureFiles.length) savedNote = await prepareLocalCapture(savedNote, captureFiles);\n        await addLocalNote(savedNote);'),
 ('(!hasCourseMaterial && ["document", "markdown", "html"].includes(active.kind))','(!localNote(active.id) && !hasCourseMaterial && ["document", "markdown", "html"].includes(active.kind))'),
 ('                !isComposingKey(e.nativeEvent) &&\n                (online || !captureFiles.length)','                !isComposingKey(e.nativeEvent)'),
 ('          {!online && captureFiles.length > 0 && <p className="capture-notice" role="status">{uiText("連線後即可儲存附件。")}</p>}\n',''),
 ('disabled={captureBusy || (!captureText.trim() && !captureFiles.length) || (!online && captureFiles.length > 0)}','disabled={captureBusy || (!captureText.trim() && !captureFiles.length)}'),
 ]
 for old,new in changes:expected=one(expected,old,new)
 assert resolved==expected,"Unexpected changes outside the eight explicit candidate App edits"
 patches=[]
 for row in receipt["files"]:
  rel=row["path"];before=(O/"current"/rel).read_bytes()
  actual=A/rel
  assert actual.is_file()==row["currentExists"]
  assert (actual.read_bytes()if actual.is_file()else b"")==before,rel
  merged=resolved.encode()if rel=="src/App.tsx"else(O/"proposal"/rel).read_bytes()
  if rel=="src/components/EditorRichContent.tsx":
   assert merged.decode()==one(before.decode(),'      runsBefore: ["paragraph"],\n',"")
  elif rel=="src/components/SaveStatus.tsx":
   assert merged.decode()==one(before.decode(),': failed || sync === "error" ? "sync-error"',': (failed && sync !== "offline") || sync === "error" ? "sync-error"')
  elif rel!="src/App.tsx":
   assert row["currentEqualsBaseline"]and merged==(O/"candidate"/rel).read_bytes()
  destination=F/"source"/rel;destination.parent.mkdir(parents=True,exist_ok=True);destination.write_bytes(merged)
  work=P/rel
  if work.exists():assert work.read_bytes()==merged
  else:work.parent.mkdir(parents=True,exist_ok=True);work.write_bytes(merged)
  delta="".join(difflib.unified_diff(before.decode().splitlines(True),merged.decode().splitlines(True),fromfile="actual-current/"+rel,tofile="merged-proposal/"+rel))
  patches.append(delta)
  result["files"].append({"path":rel,"preimage":str((O/"current"/rel).relative_to(R)),"postimage":str(destination.relative_to(R)),"beforeBytes":len(before),"afterBytes":len(merged),"currentConcurrentChangesPreserved":True,"actualStillExactCapturedBytes":True})
 (F/"resolved-vs-current.patch").write_text("".join(patches))
 result["resolution"]=["Keep current uiText RecordProperties label and add only !localNote(active.id) to default optional properties lookup","Remove obsolete translated offline attachment prohibition because offline commit is now available"]
 result["appExactBoundedReplacements"]=len(changes)
 result["complete"]=True
finally:
 (F/"verification.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
 print(json.dumps(result,ensure_ascii=False))
