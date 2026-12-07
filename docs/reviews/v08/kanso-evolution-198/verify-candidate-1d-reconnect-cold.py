#!/usr/bin/env python3
import json,os,socket,subprocess,time,traceback,zipfile,shutil,re
from pathlib import Path
from datetime import datetime,timezone
from urllib.parse import urlparse,parse_qs
from playwright.sync_api import sync_playwright
R=Path("/home/nvidia/ping/productive-ui");D=R/"docs/reviews/v08/kanso-evolution-198";E=R/"evidence/v08/kanso-evolution-198";W=R/".artifacts/kanso-evolution-198"
O=E/"candidate-1d-reconnect-cold";SOURCE=E/"candidate-1b-native/016-second-cold-complete-full.zip"
PROFILE=W/"candidate-1d-profile";DATA=W/"candidate-1d-runtime"
CHROME="/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";URL="http://127.0.0.1:24432"
NOTE2="6a36744b-a7d2-44b8-8cf2-874217c3d207"
result={"at":datetime.now(timezone.utc).isoformat(),"complete":False,"events":[],"screens":[],"nativeNetwork":[]}
def dump(path,value):path.write_text(json.dumps(value,ensure_ascii=False,indent=2)+"\n")
def event(action,**kw):
 result["events"].append({"at":datetime.now(timezone.utc).isoformat(),"action":action,**kw});dump(O/"progress.json",result)
def port_open(n):
 with socket.socket() as s:return s.connect_ex(("127.0.0.1",n))==0
def capacity():
 value=subprocess.check_output(["df","-P","/"],text=True);assert int(value.splitlines()[1].split()[4][:-1])<80;return value
def screen(page,name):
 page.screenshot(path=str(O/(name+".png")));(O/(name+".txt")).write_text(page.locator("body").inner_text());result["screens"].append(name+".png")
def settings(page):
 page.get_by_role("button",name="設定",exact=True).first.click();dlg=page.get_by_role("dialog",name="設定",exact=True);dlg.wait_for();return dlg
def close(dlg):dlg.get_by_role("button",name="關閉",exact=True).click()
def export(page,name):
 dlg=settings(page)
 with page.expect_download(timeout=120000) as info:dlg.get_by_role("button",name="匯出工作空間",exact=True).click()
 archive=O/(name+".zip");info.value.save_as(str(archive))
 if dlg.is_visible():close(dlg)
 with zipfile.ZipFile(archive) as z:manifest=json.loads(z.read("workspace.json"));entries=[{"path":i.filename,"bytes":i.file_size}for i in z.infolist()]
 dump(O/(name+"-workspace.json"),manifest);event("native-export",file=str(archive.relative_to(R)),bytes=archive.stat().st_size,entries=entries)
 return archive,manifest
def compare(before,after,name):
 prefix=O/name
 with (O/(name+"-process.log")).open("w") as log:proc=subprocess.run(["node",str(D/"compare-native-complete.mjs"),str(before),str(after),str(prefix)],stdout=log,stderr=subprocess.STDOUT,timeout=90,cwd=W)
 assert proc.returncode==0,(O/(name+"-process.log")).read_text()
 comparison=json.loads(prefix.with_suffix(".json").read_text())
 assert all(item["bytesExact"]for item in comparison["originalAttachments"]),comparison["originalAttachments"]
 assert all(file["bytesExact"]for item in comparison["captureDrafts"]for file in item["files"]),comparison["captureDrafts"]
 return comparison
def native_response(response):
 if response.url.startswith(URL+"/api/") and response.request.method in ("POST","PATCH","PUT","DELETE"):
  item={"at":datetime.now(timezone.utc).isoformat(),"method":response.request.method,"url":response.url,"status":response.status}
  try:item["body"]=response.json()
  except Exception:item["bodyText"]=response.text()
  result["nativeNetwork"].append(item)
def launch(p,offline):
 context=p.chromium.launch_persistent_context(str(PROFILE),executable_path=CHROME,headless=True,viewport={"width":1440,"height":1000},accept_downloads=True,args=["--no-sandbox","--disable-dev-shm-usage"])
 context.set_default_timeout(25000);page=context.pages[0]if context.pages else context.new_page()
 initial=[tab.url for tab in context.pages];assert all(url in ("about:blank","chrome://newtab/","chrome://new-tab-page/")for url in initial),initial
 page.goto("about:blank")
 if offline:context.set_offline(True)
 page.on("pageerror",lambda error:(O/"page-errors.log").open("a").write(str(error)+"\n"))
 page.on("response",native_response)
 event("new-whole-chrome",rawInitialURLs=initial,offlineBeforeFirstAppNavigation=offline,url=page.url)
 return context,page
def stop(server):
 if server and server.poll() is None:
  server.terminate()
  try:server.wait(timeout=25)
  except subprocess.TimeoutExpired:server.kill();server.wait(timeout=10)
 if server:event("owned-server-stopped",pid=server.pid,exit=server.returncode)
def cache_originals(page,name,expected_marker):
 values=page.evaluate("""async files=>{
  const cache=await caches.open('kanso-offline-v1');const result=[];
  for(const file of files){
   const url='/attachments/'+file.id+'/'+encodeURIComponent(file.name),response=await cache.match(url);
   if(!response)throw new Error('Original attachment cache entry missing: '+url);
   result.push({id:file.id,name:file.name,url,headers:Object.fromEntries(response.headers),status:response.status,bytes:[...new Uint8Array(await response.arrayBuffer())]});
  }
  return result;
 }""",capture_files)
 directory=O/name;directory.mkdir()
 records=[]
 with zipfile.ZipFile(SOURCE) as z:
  for value in values:
   raw=bytes(value.pop("bytes"));file=next(item for item in capture_files if item["id"]==value["id"])
   assert raw==z.read("attachments/"+file["path"]),value["name"]
   assert value["headers"].get("x-kanso-local-attachment")==expected_marker,value
   target=directory/(value["id"]+"-"+value["name"]);target.write_bytes(raw)
   records.append({**value,"bytes":len(raw),"originalBytesExact":True,"file":str(target.relative_to(R))})
 return records
def draft_store_read(page):
 return page.evaluate("""async id=>{
  const databases=await indexedDB.databases();if(!databases.some(db=>db.name==='kanso-editor-drafts'))throw new Error('Existing draft database missing');
  const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('kanso-editor-drafts');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
  try{return await new Promise((resolve,reject)=>{const r=db.transaction('drafts').objectStore('drafts').get('kanso:local-capture-files:'+id);r.onsuccess=()=>resolve({present:!!r.result,fileCount:r.result?.data?.length||0,key:r.result?.key||null});r.onerror=()=>reject(r.error)})}finally{db.close()}
 }""",capture_id)
def verify_pending(page,manifest,shot):
 page.get_by_role("button",name="快速記錄",exact=True).first.click();dialog=page.get_by_role("dialog",name="快速記錄",exact=True);dialog.wait_for()
 draft=manifest["captureDrafts"][0]
 assert dialog.get_by_role("textbox",name="快速記錄內容",exact=True).input_value()==draft["data"]["text"]
 assert "material-budget.csv" in dialog.inner_text();screen(page,shot);close(dialog)
O.mkdir(exist_ok=False);assert SOURCE.is_file()and not PROFILE.exists()and not DATA.exists()
build=json.loads((E/"candidate-1d-build.json").read_text());assert build["complete"]
entry=re.search(r'<script type="module"[^>]*src="([^"]+)"',build["distEntry"]).group(1)
shutil.copytree(W/"candidate-1b-profile",PROFILE,symlinks=True)
shutil.copytree(W/"candidate-1b-runtime",DATA,symlinks=True)
result["preservedSourceProfile"]=str((W/"candidate-1b-profile").relative_to(R))
result["exactCandidateEntry"]=entry
source_run=json.loads((E/"candidate-1b-native/verification.json").read_text());assert source_run["complete"]
with zipfile.ZipFile(SOURCE)as z:expected=json.loads(z.read("workspace.json"))
capture_id=parse_qs(urlparse(source_run["offlineCaptureSaved"]["url"]).query)["note"][0]
capture_files=[item for item in expected["attachments"]if item["note_id"]==capture_id];assert len(capture_files)==2
source_note=next(item for item in expected["notes"]if item["id"]==capture_id)
server=None;context=None;p=None
try:
 result["dfBefore"]=capacity()
 for port in (24432,24433):assert not port_open(port)
 env={**os.environ,"KANSO_DIST_DIR":str(W/"source-candidate-1d/dist"),"DATA_DIR":str(DATA),"KANSO_ACCESS_TOKEN":"","NODE_ENV":"production","DOTENV_CONFIG_PATH":str(W/"no-dotenv-file")}
 with (O/"server.log").open("w")as log:server=subprocess.Popen(["node",str(D/"runtime-entry.mjs"),str(DATA),"24432","24433"],cwd=W,env=env,stdout=log,stderr=subprocess.STDOUT)
 for _ in range(200):
  if server.poll()is not None:raise RuntimeError((O/"server.log").read_text())
  if port_open(24432)and port_open(24433):break
  time.sleep(.1)
 else:raise TimeoutError("Owned reconnect runtime")
 event("owned-original-server-reopened",pid=server.pid,data=str(DATA))
 p=sync_playwright().start();context,page=launch(p,True)
 page.goto(URL+"/?note="+capture_id,wait_until="domcontentloaded");body=page.get_by_role("textbox",name="筆記內容",exact=True);body.wait_for();page.wait_for_timeout(750)
 assert body.inner_text()==source_run["secondCold"]["wholeBody"]
 result["beforeReconnectCache"]=cache_originals(page,"cache-before-reconnect","1")
 result["beforeReconnectDraftStore"]=draft_store_read(page);assert result["beforeReconnectDraftStore"]["present"]
 screen(page,"001-complete-offline-capture-before-reconnect")
 # Leave the old loaded app before reconnecting, then load the exact new artifact.
 page.goto("about:blank");context.set_offline(False)
 page.goto(URL+"/?note="+capture_id,wait_until="domcontentloaded")
 body=page.get_by_role("textbox",name="筆記內容",exact=True);body.wait_for()
 result["updatedCandidateScripts"]=page.evaluate("[...document.scripts].map(script=>script.src)")
 assert URL+entry in result["updatedCandidateScripts"],result["updatedCandidateScripts"]
 event("native-final-candidate-navigation-and-reconnect",entry=entry)
 page.wait_for_function("id=>!JSON.parse(localStorage.getItem('kanso-local-notes')||'[]').some(note=>note.id===id)",arg=capture_id,timeout=120000)
 page.wait_for_timeout(1500)
 result["afterReconnectDraftStore"]=draft_store_read(page);assert not result["afterReconnectDraftStore"]["present"]
 result["afterReconnectCache"]=cache_originals(page,"cache-after-reconnect",None)
 page.keyboard.press("Control+s");page.wait_for_timeout(1200);page.reload(wait_until="domcontentloaded");body.wait_for();page.wait_for_timeout(1000)
 assert body.inner_text()==source_run["secondCold"]["wholeBody"],{"expected":source_run["secondCold"]["wholeBody"],"actual":body.inner_text()}
 page.wait_for_function("()=>[...document.querySelectorAll('img[src*=\"/attachments/\"]')].some(e=>e.naturalWidth===1000&&e.naturalHeight===700)")
 with page.expect_download()as download:body.get_by_role("link",name="下載附件 capture-doorway.txt",exact=True).click()
 txt=O/"online-original-capture-doorway.txt";download.value.save_as(str(txt));assert txt.read_bytes()==(E/"fixtures/capture-doorway.txt").read_bytes()
 result["afterReconnect"]={"body":body.inner_text(),"status":page.locator(".save-status").evaluate_all("(els)=>els.map(e=>({state:e.dataset.state,local:e.dataset.localState,sync:e.dataset.syncState,text:e.innerText}))"),"originalTXTDownloadExact":True}
 screen(page,"002-native-synchronized-capture-reloaded")
 page.get_by_role("button",name="快速記錄",exact=True).first.click()
 pending_dialog=page.get_by_role("dialog",name="快速記錄",exact=True);pending_dialog.wait_for()
 pending_field=pending_dialog.get_by_role("textbox",name="快速記錄內容",exact=True)
 assert pending_field.input_value()==expected["captureDrafts"][0]["data"]["text"]
 assert "material-budget.csv"in pending_dialog.inner_text()
 screen(page,"003-full-pending-after-reconnect")
 other=context.new_page();other.goto(URL+"/?note="+capture_id,wait_until="domcontentloaded")
 other.get_by_role("button",name="快速記錄",exact=True).first.wait_for()
 other.wait_for_function("()=>!!navigator.serviceWorker.controller",timeout=30000)
 cdp=context.new_cdp_session(other);cdp.send("Network.enable");cdp.send("Network.setBypassServiceWorker",{"bypass":True})
 fallback_responses=[]
 def fallback_response(response):
  if response.url==URL+"/__capture/clients":
   fallback_responses.append({"status":response.status,"headers":response.headers,"body":response.json()})
 other.on("response",fallback_response)
 other.get_by_role("button",name="快速記錄",exact=True).first.click()
 fallback_dialog=other.get_by_role("dialog",name="快速記錄",exact=True);fallback_dialog.wait_for()
 assert fallback_dialog.get_by_role("textbox",name="快速記錄內容",exact=True).input_value()==""
 assert fallback_dialog.locator(".capture-files li").count()==0
 assert fallback_dialog.locator('.capture-notice[role="alert"]').count()==0
 assert any(item["status"]==404 and item["body"]=={"error":"Not Found"}for item in fallback_responses),fallback_responses
 assert pending_field.input_value()==expected["captureDrafts"][0]["data"]["text"] and "material-budget.csv"in pending_dialog.inner_text()
 result["native404FallbackWithActiveOwner"]={"controllerPresent":other.evaluate("!!navigator.serviceWorker.controller"),"nativeChromeBypassServiceWorker":True,"actualOwnServerResponses":fallback_responses,"otherDraftNotClaimed":True,"noCaptureReadError":True,"originalPendingStillExact":True}
 screen(other,"003b-real-404-json-fallback-active-owner")
 close(fallback_dialog);cdp.send("Network.setBypassServiceWorker",{"bypass":False});cdp.detach();other.close()
 page.bring_to_front();close(pending_dialog)
 online_archive,online=export(page,"004-native-online-complete")
 online_note=next(item for item in online["notes"]if item["id"]==capture_id)
 assert online_note["notebook_id"]==source_note["notebook_id"],{"before":source_note["notebook_id"],"after":online_note["notebook_id"]}
 assert online_note["content"]["captureFiles"]==source_note["content"]["captureFiles"]
 assert {item["id"]for item in online["attachments"]if item["note_id"]==capture_id}=={item["id"]for item in capture_files}
 assert online["captureDrafts"]==expected["captureDrafts"]
 comparison=compare(SOURCE,online_archive,"005-complete-reconnect-comparison")
 assert all(item["entireDecodedObjectEqual"]for item in comparison["nativeBinaries"]),[(item["path"],item["completeDecodedDifferences"])for item in comparison["nativeBinaries"]if not item["entireDecodedObjectEqual"]]
 result["completeNativeReconnectDifferences"]=comparison["completeManifestDifferences"]
 result["nativeCaptureImportObserved"]=any(item["url"]==URL+"/api/import"and item["method"]=="POST"and 200<=item["status"]<300 for item in result["nativeNetwork"])
 result["nativeMetadataPatchObserved"]=any(item["url"]==URL+"/api/notes/"+capture_id and item["method"]=="PATCH"and 200<=item["status"]<300 for item in result["nativeNetwork"])
 assert result["nativeCaptureImportObserved"]and result["nativeMetadataPatchObserved"]
 dlg=settings(page);dlg.get_by_role("button",name="離線下載",exact=True).click()
 offline=page.get_by_role("dialog",name="離線下載",exact=True);offline.wait_for()
 offline.get_by_role("combobox",name="離線下載範圍",exact=True).select_option("workspace")
 offline.get_by_role("button",name="下載",exact=True).click()
 page.wait_for_function("()=>{const d=document.querySelector('dialog[open] .offline-download-form');return d&&d.querySelector('button')&&!d.querySelector('button').disabled}",timeout=150000)
 offline.locator(".offline-pack").filter(has_text="已下載").first.wait_for(timeout=150000)
 assert offline.locator('[role="alert"]').count()==0,offline.inner_text()
 result["finalNativeOfflinePack"]=offline.inner_text();screen(page,"005b-final-native-complete-pack");close(offline)
 # Exercise the newly observed local-note error on final source with the same full original capture and original files.
 context.set_offline(True);stop(server);server=None
 assert not port_open(24432)and not port_open(24433)
 page.get_by_role("button",name="快速記錄",exact=True).first.click()
 owner=page.get_by_role("dialog",name="快速記錄",exact=True);owner.wait_for()
 assert owner.get_by_role("textbox",name="快速記錄內容",exact=True).input_value()==expected["captureDrafts"][0]["data"]["text"]
 assert "material-budget.csv"in owner.inner_text()
 local=context.new_page();local.goto(URL+"/?note="+capture_id,wait_until="domcontentloaded")
 local.get_by_role("button",name="快速記錄",exact=True).first.click()
 capture=local.get_by_role("dialog",name="快速記錄",exact=True);capture.wait_for()
 field=capture.get_by_role("textbox",name="快速記錄內容",exact=True)
 assert field.input_value()==""and capture.locator(".capture-files li").count()==0
 original_text=expected["captureDrafts"][0]["data"]["text"]
 field.click();local.keyboard.insert_text(original_text);assert field.input_value()==original_text
 field.press("Control+z");assert field.input_value()==""
 field.press("Control+y");assert field.input_value()==original_text
 with local.expect_file_chooser()as chooser:capture.get_by_role("button",name="附加檔案",exact=True).click()
 chooser.value.set_files([str(E/"fixtures/capture-doorway.txt"),str(E/"fixtures/workshop-layout.png")])
 local.wait_for_function("()=>document.querySelectorAll('dialog.capture-modal[open] .capture-files li').length===2")
 screen(local,"005c-final-source-original-offline-capture")
 capture.get_by_role("button",name="儲存",exact=True).click();capture.wait_for(state="hidden")
 local.wait_for_function("old=>new URLSearchParams(location.search).get('note')&&new URLSearchParams(location.search).get('note')!==old",arg=capture_id)
 new_id=parse_qs(urlparse(local.url).query)["note"][0]
 local_body=local.get_by_role("textbox",name="筆記內容",exact=True);local_body.wait_for();local.wait_for_timeout(800)
 new_full_body=local_body.inner_text();assert original_text in new_full_body and "capture-doorway.txt"in new_full_body
 local.keyboard.press("Control+s");local.wait_for_timeout(1100);local.reload(wait_until="domcontentloaded");local_body.wait_for();local.wait_for_timeout(900)
 assert local_body.inner_text()==new_full_body
 assert local.evaluate("id=>JSON.parse(localStorage.getItem('kanso-local-notes')||'[]').some(note=>note.id===id)",new_id)
 assert local.locator(".record-property-error").count()==0
 assert "這篇筆記尚未下載至此裝置"not in local.locator("body").inner_text()
 local.wait_for_function("()=>[...document.querySelectorAll('img[src*=\"/attachments/\"]')].some(e=>e.naturalWidth===1000&&e.naturalHeight===700)")
 with local.expect_download()as download:local_body.get_by_role("link",name="下載附件 capture-doorway.txt",exact=True).click()
 new_txt=O/"final-local-original-capture-doorway.txt";download.value.save_as(str(new_txt));assert new_txt.read_bytes()==(E/"fixtures/capture-doorway.txt").read_bytes()
 result["newLocalCapture"]={"noteId":new_id,"wholeBody":new_full_body,"wholeNativeUndoRedo":True,"firstSaveReloadExact":True,"sameOriginalFullText":original_text,"originalTXTDownloadedExact":True,"originalPNGDimensions":{"width":1000,"height":700},"pendingLocalNotePresent":True,"noFalseMissingLocalMessage":True,"status":local.locator(".save-status").evaluate_all("(els)=>els.map(e=>({state:e.dataset.state,local:e.dataset.localState,sync:e.dataset.syncState,text:e.innerText}))")}
 screen(local,"005d-final-local-save-reload-no-false-error")
 missing=context.new_page();missing.goto(URL+"/?note=c3349830-0b83-4a12-8d8b-198000000198",wait_until="domcontentloaded")
 missing.get_by_text("無法開啟筆記",exact=False).first.wait_for()
 missing_text=missing.locator("body").inner_text()
 assert "這篇筆記尚未下載至此裝置"in missing_text,missing_text
 result["unavailableRemoteNoteRetainsError"]={"url":missing.url,"body":missing_text,"realUnavailableErrorPreserved":True}
 screen(missing,"005e-unavailable-remote-note-keeps-error");missing.close()
 assert owner.get_by_role("textbox",name="快速記錄內容",exact=True).input_value()==expected["captureDrafts"][0]["data"]["text"]
 assert "material-budget.csv"in owner.inner_text();close(owner)
 pre_cold_archive,pre_cold=export(local,"005f-final-local-plus-original-pending-full")
 assert pre_cold["captureDrafts"]==expected["captureDrafts"]
 assert {item["id"]for item in pre_cold["notes"]}=={item["id"]for item in online["notes"]}|{new_id}
 final_local_files=[item for item in pre_cold["attachments"]if item["note_id"]==new_id]
 assert [item["name"]for item in next(item for item in pre_cold["notes"]if item["id"]==new_id)["content"]["captureFiles"]]==["capture-doorway.txt","workshop-layout.png"]
 assert len(final_local_files)==2
 with zipfile.ZipFile(pre_cold_archive)as z:
  for item in final_local_files:assert z.read("attachments/"+item["path"])==(E/"fixtures"/item["name"]).read_bytes()
 new_compare=compare(online_archive,pre_cold_archive,"005g-complete-added-local-capture-comparison")
 result["newLocalCapture"]["wholeNativeDifferences"]=new_compare["completeManifestDifferences"]
 context.close();context=None;event("whole-reconnected-chrome-closed")
 assert not port_open(24432)and not port_open(24433)
 context,page=launch(p,True);page.goto(URL+"/?note="+new_id,wait_until="domcontentloaded")
 new_body=page.get_by_role("textbox",name="筆記內容",exact=True);new_body.wait_for();page.wait_for_timeout(800)
 assert new_body.inner_text()==new_full_body
 assert page.locator(".record-property-error").count()==0
 assert "這篇筆記尚未下載至此裝置"not in page.locator("body").inner_text()
 page.wait_for_function("()=>[...document.querySelectorAll('img[src*=\"/attachments/\"]')].some(e=>e.naturalWidth===1000&&e.naturalHeight===700)")
 result["newLocalCapture"]["wholeColdFinalSourceExact"]=True
 screen(page,"005h-final-whole-cold-local-no-false-error")
 page.goto(URL+"/?note="+capture_id,wait_until="domcontentloaded");body=page.get_by_role("textbox",name="筆記內容",exact=True);body.wait_for();page.wait_for_timeout(800)
 assert body.inner_text()==source_run["secondCold"]["wholeBody"]
 page.wait_for_function("()=>[...document.querySelectorAll('img[src*=\"/attachments/\"]')].some(e=>e.naturalWidth===1000&&e.naturalHeight===700)")
 result["coldFinalCandidateScripts"]=page.evaluate("[...document.scripts].map(script=>script.src)")
 assert URL+entry in result["coldFinalCandidateScripts"],result["coldFinalCandidateScripts"]
 result["afterWholeColdCache"]=cache_originals(page,"cache-after-whole-cold",None)
 with page.expect_download()as download:body.get_by_role("link",name="下載附件 capture-doorway.txt",exact=True).click()
 txt=O/"cold-after-sync-original-capture-doorway.txt";download.value.save_as(str(txt));assert txt.read_bytes()==(E/"fixtures/capture-doorway.txt").read_bytes()
 screen(page,"006-whole-cold-after-sync-original-media")
 verify_pending(page,online,"007-whole-cold-after-sync-full-pending")
 cold_archive,cold=export(page,"008-native-cold-after-sync-complete")
 cold_comparison=compare(pre_cold_archive,cold_archive,"009-complete-online-to-cold-comparison")
 assert all(item["entireDecodedObjectEqual"]for item in cold_comparison["nativeBinaries"])
 assert {item["id"]for item in cold["notes"]}=={item["id"]for item in pre_cold["notes"]}
 assert cold["captureDrafts"]==pre_cold["captureDrafts"]
 with zipfile.ZipFile(cold_archive)as z:
  for item in cold["attachments"]:assert z.read("attachments/"+item["path"])==(E/"fixtures"/item["name"]).read_bytes()
 result["completePreColdToColdDifferences"]=cold_comparison["completeManifestDifferences"]
 result["wholeColdAfterSync"]={"serverClosed":True,"offlineBeforeFirstNavigation":True,"newLocalCaptureBodyExact":True,"noFalseMissingLocalMessage":True,"completeOriginalBodyExact":True,"originalTXTDownloadedExact":True,"PNGDimensions":{"width":1000,"height":700},"cacheMarkerAbsent":True,"allNativeNoteIDsPresent":True,"pendingCaptureExact":True}
 result["complete"]=True
except Exception:
 result["failure"]=traceback.format_exc()
 if context:
  try:screen(context.pages[0],"failure-final")
  except Exception:pass
 raise
finally:
 if context:
  try:context.close();event("whole-owned-chrome-closed")
  except Exception as error:result["chromeCleanupError"]=str(error)
 if server:stop(server)
 if p:p.stop()
 result["ownedPortsClosed"]={str(port):not port_open(port)for port in (24432,24433)};result["shared19544Alive"]=port_open(19544);result["dfAfter"]=capacity()
 dump(O/"verification.json",result)
 print(json.dumps({"complete":result["complete"],"failure":result.get("failure"),"ownedPortsClosed":result["ownedPortsClosed"],"output":str(O)},ensure_ascii=False))
