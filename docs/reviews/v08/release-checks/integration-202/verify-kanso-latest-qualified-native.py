#!/usr/bin/env python3
import json,os,socket,subprocess,time,traceback,zipfile,re
from pathlib import Path
from datetime import datetime,timezone
from urllib.parse import urlparse,parse_qs
from playwright.sync_api import sync_playwright
R=Path("/home/nvidia/ping/productive-ui");D=R/"docs/reviews/v08/kanso-evolution-198";E=R/"evidence/v08/kanso-evolution-198";W=R/".artifacts/release-integration-202";E202=R/"evidence/v08/release-checks/integration-202";WORK=W/"kanso-native-latest-qualified"
O=E202/"kanso-native-latest-qualified";SOURCE=E/"candidate-1d-reconnect-cold/008-native-cold-after-sync-complete.zip"
PROFILE=WORK/"profile";DATA=WORK/"runtime"
CHROME="/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";URL="http://127.0.0.1:24464"
NOTE4="75ab2493-8dd4-4952-8ef5-4cd7598787ac"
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
def compare(before,after,name,consumed_capture_key=None):
 prefix=O/name
 with (O/(name+"-process.log")).open("w") as log:p=subprocess.run(["node",str(D/"compare-native-complete.mjs"),str(before),str(after),str(prefix)],stdout=log,stderr=subprocess.STDOUT,timeout=90,cwd=W)
 assert p.returncode==0,(O/(name+"-process.log")).read_text()
 comparison=json.loads(prefix.with_suffix(".json").read_text())
 assert comparison["completeParsing"]
 assert all(item["bytesExact"] for item in comparison["originalAttachments"]),comparison["originalAttachments"]
 assert all(file["bytesExact"] for item in comparison["captureDrafts"] if item["key"]!=consumed_capture_key for file in item["files"]),comparison["captureDrafts"]
 return comparison
def originals(archive):
 with zipfile.ZipFile(archive) as z:
  native=json.loads(z.read("workspace.json"));records=[]
  for item in native["attachments"]:
   file=E/"fixtures"/item["name"]
   assert file.is_file(),item["name"]
   raw=z.read("attachments/"+item["path"]);assert raw==file.read_bytes(),item["name"]
   records.append({"id":item["id"],"note_id":item["note_id"],"name":item["name"],"mime":item["mime"],"bytes":len(raw),"exactOriginalBytes":True})
  for draft in native.get("captureDrafts",[]):
   for item in draft.get("files",[]):
    file=E/"fixtures"/item["name"];raw=z.read(item["path"]);assert raw==file.read_bytes()
    records.append({"captureKey":draft["key"],"name":item["name"],"type":item["type"],"lastModified":item["lastModified"],"bytes":len(raw),"exactOriginalBytes":True})
 return records

def native_response(response):
 if response.url.startswith(URL+"/api/")and response.request.method in("POST","PATCH","PUT","DELETE"):
  item={"at":datetime.now(timezone.utc).isoformat(),"method":response.request.method,"url":response.url,"status":response.status}
  try:item["body"]=response.json()
  except Exception:item["bodyText"]=response.text()
  result["nativeNetwork"].append(item)
def status(page):
 return page.locator(".save-status").evaluate_all("(els)=>els.map(e=>({text:e.innerText,state:e.dataset.state,local:e.dataset.localState,sync:e.dataset.syncState}))")
def stop_owned(server):
 if server and server.poll()is None:
  server.terminate()
  try:server.wait(timeout=25)
  except subprocess.TimeoutExpired:server.kill();server.wait(timeout=10)
 if server:event("owned-server-stopped",pid=server.pid,exit=server.returncode)
 assert not port_open(24464)and not port_open(24465)
def restart_owned():
 assert not port_open(24464)and not port_open(24465)
 env={**os.environ,"KANSO_DIST_DIR":str(W/"kanso-dist-latest-stable"),"DATA_DIR":str(DATA),"KANSO_ACCESS_TOKEN":"","NODE_ENV":"production","DOTENV_CONFIG_PATH":str(W/"kanso-no-dotenv-file")}
 with(O/"server-reconnect.log").open("w")as log:
  proc=subprocess.Popen(["node",str(R/"docs/reviews/v08/release-checks/integration-202/runtime-kanso-latest-qualified.mjs"),str(DATA),"24464","24465"],cwd=W,env=env,stdout=log,stderr=subprocess.STDOUT)
 for _ in range(200):
  if proc.poll()is not None:raise RuntimeError((O/"server-reconnect.log").read_text())
  if port_open(24464)and port_open(24465):break
  time.sleep(.1)
 else:raise TimeoutError("Owned reconnect runtime")
 event("owned-server-restarted",pid=proc.pid)
 return proc
def cold_context(p):
 context=p.chromium.launch_persistent_context(str(PROFILE),executable_path=CHROME,headless=True,locale="zh-TW",viewport={"width":1440,"height":1000},accept_downloads=True,args=["--no-sandbox","--disable-dev-shm-usage"])
 context.set_default_timeout(25000);page=context.pages[0]if context.pages else context.new_page()
 initial=[tab.url for tab in context.pages];assert all(url in("about:blank","chrome://newtab/","chrome://new-tab-page/")for url in initial),initial
 page.goto("about:blank");context.set_offline(True)
 page.on("pageerror",lambda error:(O/"page-errors.log").open("a").write(str(error)+"\n"));page.on("response",native_response)
 event("new-whole-chrome-offline-before-navigation",initialURLs=initial,url=page.url,offline=True)
 return context,page
def original_csv_download(page,body,name):
 with page.expect_download()as info:body.get_by_role("link",name="下載附件 material-budget.csv",exact=True).click()
 path=O/(name+".csv");info.value.save_as(str(path));assert path.read_bytes()==(E/"fixtures/material-budget.csv").read_bytes()
 return {"path":str(path.relative_to(R)),"bytes":path.stat().st_size,"exactOriginalBytes":True}
def cache_csv(page,file,name,marker):
 value=page.evaluate("""async file=>{
  const cache=await caches.open('kanso-offline-v1');
  const url='/attachments/'+file.id+'/'+encodeURIComponent(file.name);
  const response=await cache.match(url);if(!response)throw new Error('Original cache entry missing '+url);
  return {url,status:response.status,headers:Object.fromEntries(response.headers),bytes:[...new Uint8Array(await response.arrayBuffer())]};
 }""",file)
 raw=bytes(value.pop("bytes"));assert raw==(E/"fixtures/material-budget.csv").read_bytes()
 assert value["headers"].get("x-kanso-local-attachment")==marker,value
 path=O/(name+".csv");path.write_bytes(raw)
 return {**value,"bytes":len(raw),"exactOriginalBytes":True,"file":str(path.relative_to(R))}

assert not WORK.exists();WORK.mkdir(parents=True)
O.mkdir(parents=True,exist_ok=False);assert SOURCE.is_file();assert not PROFILE.exists() and not DATA.exists()
assert json.loads((E/"candidate-1d-reconnect-cold/verification.json").read_text())["complete"]
build=json.loads((E202/"kanso/latest-stable-source-build/verification.json").read_text());assert build["complete"]
entry=re.search(r'<script type="module"[^>]*src="([^"]+)"',build["distEntry"]).group(1)
result["exactCandidateEntry"]=entry
with zipfile.ZipFile(SOURCE) as z:expected=json.loads(z.read("workspace.json"))
source_run=json.loads((E/"candidate-1d-reconnect-cold/verification.json").read_text())
capture_id=source_run["newLocalCapture"]["noteId"]
capture_expected=next(item for item in expected["notes"] if item["id"]==capture_id)
result["sourceOriginals"]=originals(SOURCE);result["sourceManifest"]=expected;result["sourceZIPBytes"]=SOURCE.stat().st_size
server=None;context=None;p=None
try:
 result["dfBefore"]=capacity()
 for port in (24464,24465,24466,24467):assert not port_open(port),"Owned port occupied: "+str(port)
 DATA.mkdir()
 env={**os.environ,"KANSO_DIST_DIR":str(W/"kanso-dist-latest-stable"),"DATA_DIR":str(DATA),"KANSO_ACCESS_TOKEN":"","NODE_ENV":"production","DOTENV_CONFIG_PATH":str(W/"no-dotenv-file")}
 with (O/"server.log").open("w") as log:
  server=subprocess.Popen(["node",str(R/"docs/reviews/v08/release-checks/integration-202/runtime-kanso-latest-qualified.mjs"),str(DATA),"24464","24465"],cwd=W,env=env,stdout=log,stderr=subprocess.STDOUT)
 for _ in range(200):
  if server.poll() is not None:raise RuntimeError((O/"server.log").read_text())
  if port_open(24464) and port_open(24465):break
  time.sleep(.1)
 else:raise TimeoutError("Fresh owned runtime")
 event("fresh-owned-server-started",pid=server.pid,emptyDataDirectoryBeforeStart=True)
 p=sync_playwright().start();context=p.chromium.launch_persistent_context(str(PROFILE),executable_path=CHROME,headless=True,locale="zh-TW",viewport={"width":1440,"height":1000},accept_downloads=True,args=["--no-sandbox","--disable-dev-shm-usage"])
 context.set_default_timeout(25000);page=context.pages[0] if context.pages else context.new_page()
 page.on("pageerror",lambda error:(O/"page-errors.log").open("a").write(str(error)+"\n"));page.on("response",native_response)
 result["freshProfileInitialURLs"]=[tab.url for tab in context.pages];assert all(url in ("about:blank","chrome://newtab/","chrome://new-tab-page/")for url in result["freshProfileInitialURLs"])
 page.goto(URL,wait_until="domcontentloaded");page.get_by_role("button",name="設定",exact=True).first.wait_for()
 empty_archive,empty_native=export(page,"001-empty-before-native-import")
 assert not empty_native["notes"] and not empty_native["attachments"] and not empty_native["versions"],empty_native
 result["exactCandidateScripts"]=page.evaluate("[...document.scripts].map(script=>script.src)")
 assert URL+entry in result["exactCandidateScripts"],result["exactCandidateScripts"]
 screen(page,"002-empty-fresh-workspace")
 dlg=settings(page)
 with page.expect_file_chooser() as chooser:dlg.get_by_role("button",name="匯入檔案",exact=True).click()
 chooser.value.set_files(str(SOURCE));page.get_by_text("已匯入 "+str(len(expected["notes"]))+" 篇筆記",exact=False).first.wait_for(timeout=120000)
 if dlg.is_visible():close(dlg)
 event("full-native-import-actual-file-chooser",archive=str(SOURCE.relative_to(R)),notes=len(expected["notes"]),originalZIPBytes=SOURCE.stat().st_size)
 page.goto(URL+"/?note="+capture_id,wait_until="domcontentloaded");body=page.get_by_role("textbox",name="筆記內容",exact=True);body.wait_for();page.wait_for_timeout(900)
 assert source_run["newLocalCapture"]["wholeBody"]==body.inner_text(),{"before":source_run["newLocalCapture"]["wholeBody"],"after":body.inner_text()}
 page.wait_for_function("()=>[...document.querySelectorAll('img[src*=\"/attachments/\"]')].some(e=>e.naturalWidth===1000&&e.naturalHeight===700)")
 screen(page,"003-fresh-original-capture-restored")
 with page.expect_download() as download:body.get_by_role("link",name="下載附件 capture-doorway.txt",exact=True).click()
 path=O/"restored-capture-doorway.txt";download.value.save_as(str(path));assert path.read_bytes()==(E/"fixtures/capture-doorway.txt").read_bytes()
 page.get_by_role("button",name="快速記錄",exact=True).first.click();dialog=page.get_by_role("dialog",name="快速記錄",exact=True);dialog.wait_for()
 draft=expected["captureDrafts"][0];assert dialog.get_by_role("textbox",name="快速記錄內容",exact=True).input_value()==draft["data"]["text"]
 assert "material-budget.csv" in dialog.inner_text();screen(page,"004-fresh-full-pending-capture");close(dialog)
 restored_archive,restored=export(page,"005-fresh-native-reexport")
 result["restoreOriginals"]=originals(restored_archive)
 comparison=compare(SOURCE,restored_archive,"006-complete-fresh-restore-comparison")
 assert all(item["bytesExact"]and item["entireDecodedObjectEqual"]for item in comparison["nativeBinaries"]),[(item["path"],item["completeDecodedDifferences"])for item in comparison["nativeBinaries"]if not item["entireDecodedObjectEqual"]]
 for collection in ("workspaces","notebooks","notes","links","versions","attachments"):
  assert {item["id"]for item in expected[collection]}=={item["id"]for item in restored[collection]},collection
 assert restored["captureDrafts"]==expected["captureDrafts"]
 assert all(item["exactOrder"]for item in comparison["identities"]),comparison["identities"]
 result["freshRestore"]={"wholeNativeDecodedObjectsEqual":True,"allOriginalIDsPresent":True,"allMediaBytesExact":True,"fullPendingCaptureExact":True,"originalTXTDownloadExact":True,"nativeManifestDifferences":comparison["completeManifestDifferences"],"comparison":"006-complete-fresh-restore-comparison.json"}
 page.goto(URL+"/?note="+NOTE4,wait_until="domcontentloaded");body=page.get_by_role("textbox",name="筆記內容",exact=True);body.wait_for();page.wait_for_timeout(800)
 original=body.inner_text();addition="獨立空白工作空間還原後的下一次原生續寫：完整原文、版本、關聯與原始附件仍可繼續使用。"
 body.locator(".bn-inline-content").first.click();body.press("Control+End");body.press("Enter");page.keyboard.insert_text(addition)
 changed=body.inner_text();assert original in changed and addition in changed
 page.keyboard.press("Control+s");page.wait_for_timeout(1000);page.reload(wait_until="domcontentloaded");body.wait_for();page.wait_for_timeout(750)
 assert body.inner_text()==changed
 page.wait_for_function("()=>{const s=document.querySelector('.save-status');return s&&s.dataset.syncState==='saved'&&s.dataset.state==='saved'}",timeout=60000)
 result["nextEdit"]={"noteId":NOTE4,"beforeFullBody":original,"addition":addition,"afterFullBody":body.inner_text(),"saveReloadExact":True,"status":page.locator(".save-status").evaluate_all("(els)=>els.map(e=>({text:e.innerText,state:e.dataset.state,local:e.dataset.localState,sync:e.dataset.syncState}))")}
 screen(page,"007-restored-next-edit-save-reload")
 next_archive,next_native=export(page,"008-fresh-next-edit-native-full")
 result["nextEditOriginals"]=originals(next_archive)
 compare(restored_archive,next_archive,"009-complete-next-edit-comparison")

 # Verify the merged EditorRichContent on the original169 native whole-clear case.
 original_clear="這段文字寫完後，我想選取全部再重新起草。";rewrite="重新起草的第一段，應該直接從這句話開始。"
 page.get_by_role("button",name="新增筆記",exact=True).first.click()
 title=page.get_by_role("textbox",name="筆記標題",exact=True);title.wait_for();title.click();title.press("Control+a");page.keyboard.insert_text("整合版空白重寫的操作檢查");title.press("Tab")
 body=page.get_by_role("textbox",name="筆記內容",exact=True);body.wait_for();body.click();page.keyboard.insert_text(original_clear);page.wait_for_timeout(600)
 body.press("Control+a");body.press("Backspace");page.wait_for_timeout(350)
 cleared={"text":body.inner_text(),"html":body.inner_html(),"emptyTargets":body.locator('a[href="/?note="]').count()}
 assert not cleared["text"].strip()and cleared["emptyTargets"]==0
 screen(page,"010-merged-native-clear")
 page.get_by_role("button",name="復原",exact=True).first.click();page.wait_for_timeout(300);assert body.inner_text()==original_clear
 whole_undo=body.inner_text()
 page.get_by_role("button",name="重做",exact=True).first.click();page.wait_for_timeout(300);assert not body.inner_text().strip()
 page.keyboard.press("Control+s");page.wait_for_timeout(850);page.reload(wait_until="domcontentloaded");body.wait_for();page.wait_for_timeout(600)
 assert not body.inner_text().strip()and body.locator('a[href="/?note="]').count()==0
 body.click();page.keyboard.insert_text(rewrite);page.keyboard.press("Control+s");page.wait_for_timeout(900)
 page.reload(wait_until="domcontentloaded");body.wait_for();page.wait_for_timeout(700)
 assert body.inner_text().strip()==rewrite and body.locator('a[href="/?note="]').count()==0
 clear_note=parse_qs(urlparse(page.url).query)["note"][0]
 result["mergedNativeClear"]={"noteId":clear_note,"cleared":cleared,"wholeUndo":whole_undo,"wholeRedo":"","rewrite":body.inner_text(),"saveReloadExact":True}
 screen(page,"011-merged-native-rewrite-save-reload")
 before_offline_archive,before_offline=export(page,"012-before-offline-native-full")
 clear_comparison=compare(next_archive,before_offline_archive,"013-complete-new-clear-note-comparison")
 assert all(item["bytesExact"]and item["entireDecodedObjectEqual"]for item in clear_comparison["nativeBinaries"])
 assert before_offline["captureDrafts"]==expected["captureDrafts"]
 # Download the exact merged shell through the existing native control.
 dlg=settings(page);dlg.get_by_role("button",name="離線下載",exact=True).click()
 offline=page.get_by_role("dialog",name="離線下載",exact=True);offline.wait_for()
 offline.get_by_role("combobox",name="離線下載範圍",exact=True).select_option("workspace")
 offline.get_by_role("button",name="下載",exact=True).click()
 page.wait_for_function("()=>{const d=document.querySelector('dialog[open] .offline-download-form');return d&&d.querySelector('button')&&!d.querySelector('button').disabled}",timeout=150000)
 offline.locator(".offline-pack").filter(has_text="已下載").first.wait_for(timeout=150000)
 assert offline.locator('[role="alert"]').count()==0,offline.inner_text()
 result["mergedOfflinePack"]=offline.inner_text();screen(page,"014-merged-complete-native-offline-pack");close(offline)
 context.set_offline(True);stop_owned(server);server=None
 # Offline metadata is the reproduced SaveStatus case; preserve the full note body.
 page.goto(URL+"/?note="+NOTE4,wait_until="domcontentloaded");body=page.get_by_role("textbox",name="筆記內容",exact=True);body.wait_for();page.wait_for_timeout(700)
 assert body.inner_text()==changed
 title=page.get_by_role("textbox",name="筆記標題",exact=True)
 old_title=title.input_value();offline_title=old_title+"｜整合離線補記"
 title.click();title.press("Control+a");page.keyboard.insert_text(offline_title)
 title.press("Control+z");assert title.input_value()==old_title
 title.press("Control+y");assert title.input_value()==offline_title
 title.press("Tab");page.keyboard.press("Control+s");page.wait_for_timeout(900)
 page.reload(wait_until="domcontentloaded");body.wait_for();page.wait_for_timeout(750)
 assert body.inner_text()==changed and title.input_value()==offline_title
 offline_status=status(page);assert offline_status and all(row["state"]=="local-saved"and row["local"]=="saved"and row["sync"]=="offline"for row in offline_status),offline_status
 result["mergedOfflineMetadata"]={"noteId":NOTE4,"beforeTitle":old_title,"afterTitle":offline_title,"wholeNativeTitleUndoRedo":True,"wholeBodyExact":True,"status":offline_status}
 screen(page,"015-merged-offline-title-save-reload")
 # Commit the imported pending CSV through its existing native Save.
 page.get_by_role("button",name="快速記錄",exact=True).first.click()
 capture=page.get_by_role("dialog",name="快速記錄",exact=True);capture.wait_for()
 draft=expected["captureDrafts"][0];field=capture.get_by_role("textbox",name="快速記錄內容",exact=True)
 assert field.input_value()==draft["data"]["text"]and "material-budget.csv"in capture.inner_text()
 assert capture.get_by_role("button",name="儲存",exact=True).is_enabled()
 page.set_viewport_size({"width":390,"height":844});page.wait_for_timeout(400);screen(page,"016-merged-original-pending-csv-phone")
 assert field.input_value()==draft["data"]["text"]
 page.set_viewport_size({"width":1440,"height":1000});page.wait_for_timeout(350)
 capture.get_by_role("button",name="儲存",exact=True).click();capture.wait_for(state="hidden")
 page.wait_for_function("old=>new URLSearchParams(location.search).get('note')&&new URLSearchParams(location.search).get('note')!==old",arg=NOTE4)
 csv_note=parse_qs(urlparse(page.url).query)["note"][0];assert csv_note not in{row["id"]for row in before_offline["notes"]}
 body=page.get_by_role("textbox",name="筆記內容",exact=True);body.wait_for();page.wait_for_timeout(850)
 csv_body=body.inner_text();assert draft["data"]["text"]in csv_body and "material-budget.csv"in csv_body
 page.keyboard.press("Control+s");page.wait_for_timeout(900);page.reload(wait_until="domcontentloaded");body.wait_for();page.wait_for_timeout(750)
 assert body.inner_text()==csv_body
 csv_status=status(page);assert csv_status and all(row["state"]=="local-saved"and row["sync"]=="offline"for row in csv_status),csv_status
 assert page.locator(".record-property-error").count()==0
 csv_download=original_csv_download(page,body,"017-original-csv-after-offline-save")
 screen(page,"018-merged-offline-csv-save-reload")
 pre_cold_archive,pre_cold=export(page,"019-offline-csv-committed-native-full")
 assert not pre_cold["captureDrafts"]
 committed=next(note for note in pre_cold["notes"]if note["id"]==csv_note)
 assert committed["notebook_id"]==draft["data"]["notebookId"]
 metadata=committed["content"]["captureFiles"];assert len(metadata)==len(draft["files"])==1
 for key in("name","type","lastModified"):assert metadata[0][key]==draft["files"][0][key],key
 assert metadata[0]["size"]==309
 csv_attachment=next(item for item in pre_cold["attachments"]if item["id"]==metadata[0]["id"])
 result["mergedOfflineCapture"]={"noteId":csv_note,"fullOriginalPending":draft,"wholeNativeCommittedNote":committed,"wholeBody":csv_body,"status":csv_status,"download":csv_download,"cacheBeforeSync":cache_csv(page,csv_attachment,"020-original-local-cache","1")}
 result["offlineOriginals"]=originals(pre_cold_archive)
 offline_comparison=compare(before_offline_archive,pre_cold_archive,"021-complete-offline-csv-commit-comparison",consumed_capture_key=draft["key"])
 assert all(item["bytesExact"]and item["entireDecodedObjectEqual"]for item in offline_comparison["nativeBinaries"])
 # Whole Chrome and own server are both stopped before new Chrome's first offline navigation.
 context.close();context=None;event("whole-merged-chrome-closed-before-cold")
 assert not port_open(24464)and not port_open(24465)
 context,page=cold_context(p);page.goto(URL+"/?note="+csv_note,wait_until="domcontentloaded")
 body=page.get_by_role("textbox",name="筆記內容",exact=True);body.wait_for();page.wait_for_timeout(750)
 assert URL+entry in page.evaluate("[...document.scripts].map(s=>s.src)")
 assert body.inner_text()==csv_body and page.locator(".record-property-error").count()==0
 cold_status=status(page);assert cold_status and all(row["state"]=="local-saved"and row["sync"]=="offline"for row in cold_status)
 cold_download=original_csv_download(page,body,"022-original-csv-whole-cold")
 screen(page,"023-merged-whole-cold-csv")
 page.goto(URL+"/?note="+NOTE4,wait_until="domcontentloaded");body.wait_for();page.wait_for_timeout(650)
 assert body.inner_text()==changed and page.get_by_role("textbox",name="筆記標題",exact=True).input_value()==offline_title
 page.goto(URL+"/?note="+csv_note,wait_until="domcontentloaded");body.wait_for();page.wait_for_timeout(650)
 cold_archive,cold_native=export(page,"024-merged-whole-cold-native-full")
 cold_comparison=compare(pre_cold_archive,cold_archive,"025-complete-whole-cold-comparison")
 assert all(item["bytesExact"]and item["entireDecodedObjectEqual"]for item in cold_comparison["nativeBinaries"])
 assert all(item["bytesExact"]for item in cold_comparison["otherEntries"])
 assert all(row["path"]=="$.exported_at"for row in cold_comparison["completeManifestDifferences"]),cold_comparison["completeManifestDifferences"]
 result["mergedWholeCold"]={"serverOff":True,"offlineBeforeFirstAppNavigation":True,"exactMergedEntry":entry,"wholeBodyExact":True,"originalCSVDownload":cold_download,"offlineTitleExact":True,"status":cold_status,"completeNativeDifferences":cold_comparison["completeManifestDifferences"]}
 # Reconnect the same owned dataset through the normal app sync path.
 server=restart_owned();context.set_offline(False)
 page.wait_for_function("id=>!JSON.parse(localStorage.getItem('kanso-local-notes')||'[]').some(note=>note.id===id)",arg=csv_note,timeout=60000)
 page.reload(wait_until="domcontentloaded");body.wait_for();page.wait_for_timeout(900)
 page.wait_for_function("()=>{const s=document.querySelector('.save-status');return s&&s.dataset.syncState==='saved'&&s.dataset.state==='saved'}",timeout=60000)
 assert body.inner_text()==csv_body
 online_status=status(page);online_download=original_csv_download(page,body,"026-original-csv-after-reconnect")
 screen(page,"027-merged-reconnected-csv-synced")
 online_archive,online_native=export(page,"028-merged-reconnected-native-full")
 online_comparison=compare(cold_archive,online_archive,"029-complete-reconnect-comparison")
 assert all(item["bytesExact"]and item["entireDecodedObjectEqual"]for item in online_comparison["nativeBinaries"])
 assert not online_native["captureDrafts"]
 assert next(note for note in online_native["notes"]if note["id"]==csv_note)["content"]==committed["content"]
 assert next(note for note in online_native["notes"]if note["id"]==NOTE4)["title"]==offline_title
 assert any(item["url"]==URL+"/api/import"and item["method"]=="POST"and 200<=item["status"]<300 for item in result["nativeNetwork"])
 assert any(item["url"]==URL+"/api/notes/"+csv_note and item["method"]=="PATCH"and 200<=item["status"]<300 for item in result["nativeNetwork"])
 result["mergedReconnect"]={"status":online_status,"download":online_download,"cacheAfterSync":cache_csv(page,csv_attachment,"030-original-normal-cache-after-sync",None),"completeNativeDifferences":online_comparison["completeManifestDifferences"],"nativeImportAndPatchObserved":True}
 result["finalOriginals"]=originals(online_archive)
 for note in expected["notes"]:
  current=next(item for item in online_native["notes"]if item["id"]==note["id"])
  if note["id"]==NOTE4:
   blocks=note["content"]["blocks"];assert current["content"]["blocks"][:len(blocks)]==blocks and len(current["content"]["blocks"])==len(blocks)+1
  else:assert current["content"]==note["content"],note["id"]
 for key in("workspaces","notebooks","links"):assert online_native[key]==expected[key],key
 for key in("versions","aliases"):
  indices=[online_native[key].index(item)for item in expected[key]];assert indices==sorted(indices)
 result["fullSourceToFinalComparison"]=compare(SOURCE,online_archive,"031-full-original-source-to-final-comparison",consumed_capture_key=draft["key"])["completeManifestDifferences"]
 result["originalSourceAudit"]={"allSevenOriginalNotesAndCompleteContentsPresent":True,"onlyNOTE4OneNativeParagraphAndTitleChanged":True,"allOriginalVersionsAliasesNotebooksLinksAndOrderPresent":True,"originalPendingCommittedWithExactMetadataAndBytes":True,"allOriginalMediaBytesExact":True}
 result["finalNativeExport"]="028-merged-reconnected-native-full.zip"

 result["complete"]=True
except Exception:
 result["failure"]=traceback.format_exc()
 if context:
  try:screen(context.pages[0],"failure-final")
  except Exception:pass
 raise
finally:
 if context:
  try:context.close();event("whole-fresh-chrome-closed")
  except Exception as error:result["chromeCleanupError"]=str(error)
 if server:
  if server.poll() is None:
   server.terminate()
   try:server.wait(timeout=25)
   except subprocess.TimeoutExpired:server.kill();server.wait(timeout=10)
  result["serverExit"]=server.returncode;event("fresh-owned-server-closed",pid=server.pid,exit=server.returncode)
 if p:p.stop()
 result["ownedPortsClosed"]={str(port):not port_open(port)for port in (24464,24465,24466,24467)};result["shared19544Alive"]=port_open(19544);result["dfAfter"]=capacity()
 dump(O/"verification.json",result)
 print(json.dumps({"complete":result["complete"],"failure":result.get("failure"),"ownedPortsClosed":result["ownedPortsClosed"],"output":str(O)},ensure_ascii=False))
