#!/usr/bin/env python3
"""Finish observations after the native online export omitted its optional empty captureDrafts field."""
from pathlib import Path
R=Path("/home/nvidia/ping/productive-ui")
helper=R/"docs/reviews/v08/release-checks/integration-202/verify-kanso-latest-qualified-native.py"
source=helper.read_text()
exec(compile(source[:source.index("assert not WORK.exists();WORK.mkdir(parents=True)")],str(helper),"exec"))
Q=O;O=E202/"kanso-latest-native-completion";O.mkdir(exist_ok=False)
prior=json.loads((Q/"verification.json").read_text())
assert not prior["complete"] and "KeyError: 'captureDrafts'" in prior["failure"]
result={**prior,"complete":False,"originalFailureEvidence":str((Q/"verification.json").relative_to(R)),"continuationEvents":[]}
result.pop("failure",None)
result["harnessCorrection"]="Online export has an optional captureDrafts property: App only appends it when drafts exist. The original missing-key assertion and full raw files remain unchanged."
result["originalWorkReplayed"]=False
entry=prior["exactCandidateEntry"];csv_note=prior["mergedOfflineCapture"]["noteId"]
csv_body=prior["mergedOfflineCapture"]["wholeBody"];draft=prior["mergedOfflineCapture"]["fullOriginalPending"]
final_archive=Q/"028-merged-reconnected-native-full.zip"
with zipfile.ZipFile(SOURCE)as z:expected=json.loads(z.read("workspace.json"))
with zipfile.ZipFile(final_archive)as z:online_native=json.loads(z.read("workspace.json"))
with zipfile.ZipFile(Q/"024-merged-whole-cold-native-full.zip")as z:cold_native=json.loads(z.read("workspace.json"))
comparison=json.loads((Q/"029-complete-reconnect-comparison.json").read_text())
assert not online_native.get("captureDrafts",[])
assert all(x["bytesExact"]and x["entireDecodedObjectEqual"]for x in comparison["nativeBinaries"])
assert all(x["bytesExact"]for x in comparison["originalAttachments"])
committed=prior["mergedOfflineCapture"]["wholeNativeCommittedNote"]
assert next(n for n in online_native["notes"]if n["id"]==csv_note)["content"]==committed["content"]
assert next(n for n in online_native["notes"]if n["id"]==NOTE4)["title"]==next(n for n in cold_native["notes"]if n["id"]==NOTE4)["title"]
assert any(x["url"]==URL+"/api/import"and x["method"]=="POST"and 200<=x["status"]<300 for x in prior["nativeNetwork"])
assert any(x["url"]==URL+"/api/notes/"+csv_note and x["method"]=="PATCH"and 200<=x["status"]<300 for x in prior["nativeNetwork"])
for note in expected["notes"]:
 current=next(n for n in online_native["notes"]if n["id"]==note["id"])
 if note["id"]==NOTE4:
  blocks=note["content"]["blocks"];assert current["content"]["blocks"][:len(blocks)]==blocks and len(current["content"]["blocks"])==len(blocks)+1
 else:assert current["content"]==note["content"],note["id"]
for key in("workspaces","notebooks","links"):assert online_native[key]==expected[key],key
for key in("versions","aliases"):
 positions=[online_native[key].index(item)for item in expected[key]];assert positions==sorted(positions)
result["finalOriginals"]=originals(final_archive)
result["fullSourceToFinalComparison"]=compare(SOURCE,final_archive,"031-full-original-source-to-final-comparison",consumed_capture_key=draft["key"])["completeManifestDifferences"]
result["originalSourceAudit"]={"allSevenOriginalNotesAndCompleteContentsPresent":True,"onlyNOTE4OneNativeParagraphAndTitleChanged":True,"allOriginalVersionsAliasesNotebooksLinksAndOrderPresent":True,"originalPendingCommittedWithExactMetadataAndBytes":True,"allOriginalMediaBytesExact":True}
server=None;context=None;p=None
try:
 result["dfBeforeCompletion"]=capacity();server=restart_owned()
 p=sync_playwright().start();context=p.chromium.launch_persistent_context(str(PROFILE),executable_path=CHROME,headless=True,locale="zh-TW",viewport={"width":1440,"height":1000},accept_downloads=True,args=["--no-sandbox","--disable-dev-shm-usage"])
 context.set_default_timeout(25000);page=context.pages[0]if context.pages else context.new_page()
 page.goto(URL+"/?note="+csv_note,wait_until="domcontentloaded")
 body=page.get_by_role("textbox",name="筆記內容",exact=True);body.wait_for()
 page.wait_for_function("()=>{const s=document.querySelector('.save-status');return s&&s.dataset.syncState==='saved'&&s.dataset.state==='saved'}",timeout=60000)
 assert body.inner_text()==csv_body
 assert URL+entry in page.evaluate("[...document.scripts].map(s=>s.src)")
 assert page.locator(".record-property-error").count()==0
 local=page.evaluate("({notes:JSON.parse(localStorage.getItem('kanso-local-notes')||'[]'),metadata:JSON.parse(localStorage.getItem('kanso-unsaved-metadata')||'[]')})")
 assert not local["notes"]and not local["metadata"],local
 download=original_csv_download(page,body,"032-original-csv-completion")
 attachment=next(item for item in online_native["attachments"]if item["note_id"]==csv_note)
 cache=cache_csv(page,attachment,"033-normal-cache-after-reconnect",None)
 screen(page,"034-complete-merged-reconnected-csv")
 result["mergedReconnect"]={"status":status(page),"download":download,"cacheAfterSync":cache,"nativeImportAndPatchObserved":True,"completeNativeDifferences":comparison["completeManifestDifferences"],"noRemainingLocalNotesOrMetadata":True}
 result["finalNativeExport"]=str(final_archive.relative_to(R))
 result["complete"]=True
except Exception:
 result["failure"]=traceback.format_exc();raise
finally:
 if context:context.close()
 if server:
  if server.poll()is None:
   server.terminate()
   try:server.wait(timeout=25)
   except subprocess.TimeoutExpired:server.kill();server.wait(timeout=10)
  result["completionServerExit"]=server.returncode
 if p:p.stop()
 result["ownedPortsClosed"]={str(port):not port_open(port)for port in(24464,24465,24466,24467)}
 result["shared19544Alive"]=port_open(19544);result["dfAfter"]=capacity()
 dump(O/"verification.json",result)
 print(json.dumps({"complete":result["complete"],"failure":result.get("failure"),"exactCandidateEntry":entry,"output":str(O)},ensure_ascii=False))
