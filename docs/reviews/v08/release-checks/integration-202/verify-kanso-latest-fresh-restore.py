#!/usr/bin/env python3
import json,os,socket,subprocess,time,traceback,zipfile,re
from pathlib import Path
from datetime import datetime,timezone
from urllib.parse import urlparse,parse_qs
from playwright.sync_api import sync_playwright
R=Path("/home/nvidia/ping/productive-ui");D=R/"docs/reviews/v08/kanso-evolution-198";E=R/"evidence/v08/kanso-evolution-198";W=R/".artifacts/release-integration-202";E202=R/"evidence/v08/release-checks/integration-202"
O=E202/"kanso-latest-fresh-restore";SOURCE=E202/"kanso-native-latest-qualified/028-merged-reconnected-native-full.zip"
PROFILE=W/"kanso-latest-fresh-profile";DATA=W/"kanso-latest-fresh-runtime"
CHROME="/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";URL="http://127.0.0.1:24466"
NOTE4="75ab2493-8dd4-4952-8ef5-4cd7598787ac"
result={"at":datetime.now(timezone.utc).isoformat(),"complete":False,"events":[],"screens":[]}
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
 with (O/(name+"-process.log")).open("w") as log:p=subprocess.run(["node",str(D/"compare-native-complete.mjs"),str(before),str(after),str(prefix)],stdout=log,stderr=subprocess.STDOUT,timeout=90,cwd=W)
 assert p.returncode==0,(O/(name+"-process.log")).read_text()
 comparison=json.loads(prefix.with_suffix(".json").read_text())
 assert comparison["completeParsing"]
 assert all(item["bytesExact"] for item in comparison["originalAttachments"]),comparison["originalAttachments"]
 assert all(file["bytesExact"] for item in comparison["captureDrafts"] for file in item["files"]),comparison["captureDrafts"]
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
O.mkdir(exist_ok=False);assert SOURCE.is_file();assert not PROFILE.exists() and not DATA.exists()
assert json.loads((E202/"kanso-latest-native-completion/verification.json").read_text())["complete"]
build=json.loads((E202/"kanso/latest-stable-source-build/verification.json").read_text());assert build["complete"]
entry=re.search(r'<script type="module"[^>]*src="([^"]+)"',build["distEntry"]).group(1)
result["exactCandidateEntry"]=entry
with zipfile.ZipFile(SOURCE) as z:expected=json.loads(z.read("workspace.json"))
source_run=json.loads((E202/"kanso-latest-native-completion/verification.json").read_text())
capture_id=source_run["mergedOfflineCapture"]["noteId"]
capture_expected=next(item for item in expected["notes"] if item["id"]==capture_id)
result["sourceOriginals"]=originals(SOURCE);result["sourceManifest"]=expected;result["sourceZIPBytes"]=SOURCE.stat().st_size
server=None;context=None;p=None
try:
 result["dfBefore"]=capacity()
 for port in (24466,24467):assert not port_open(port),"Owned port occupied: "+str(port)
 DATA.mkdir()
 env={**os.environ,"KANSO_DIST_DIR":str(W/"kanso-dist-latest-stable"),"DATA_DIR":str(DATA),"KANSO_ACCESS_TOKEN":"","NODE_ENV":"production","DOTENV_CONFIG_PATH":str(W/"no-dotenv-file")}
 with (O/"server.log").open("w") as log:
  server=subprocess.Popen(["node",str(R/"docs/reviews/v08/release-checks/integration-202/runtime-kanso-latest-fresh.mjs"),str(DATA),"24466","24467"],cwd=W,env=env,stdout=log,stderr=subprocess.STDOUT)
 for _ in range(200):
  if server.poll() is not None:raise RuntimeError((O/"server.log").read_text())
  if port_open(24466) and port_open(24467):break
  time.sleep(.1)
 else:raise TimeoutError("Fresh owned runtime")
 event("fresh-owned-server-started",pid=server.pid,emptyDataDirectoryBeforeStart=True)
 p=sync_playwright().start();context=p.chromium.launch_persistent_context(str(PROFILE),executable_path=CHROME,headless=True,locale="zh-TW",viewport={"width":1440,"height":1000},accept_downloads=True,args=["--no-sandbox","--disable-dev-shm-usage"])
 context.set_default_timeout(25000);page=context.pages[0] if context.pages else context.new_page()
 page.on("pageerror",lambda error:(O/"page-errors.log").open("a").write(str(error)+"\n"))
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
 assert source_run["mergedOfflineCapture"]["wholeBody"]==body.inner_text(),{"before":source_run["mergedOfflineCapture"]["wholeBody"],"after":body.inner_text()}
 screen(page,"003-fresh-original-capture-restored")
 with page.expect_download() as download:body.get_by_role("link",name="下載附件 material-budget.csv",exact=True).click()
 path=O/"restored-material-budget.csv";download.value.save_as(str(path));assert path.read_bytes()==(E/"fixtures/material-budget.csv").read_bytes()
 assert not expected.get("captureDrafts",[])
 restored_archive,restored=export(page,"005-fresh-native-reexport")
 result["restoreOriginals"]=originals(restored_archive)
 comparison=compare(SOURCE,restored_archive,"006-complete-fresh-restore-comparison")
 assert all(item["entireDecodedObjectEqual"]for item in comparison["nativeBinaries"]),[(item["path"],item["completeDecodedDifferences"])for item in comparison["nativeBinaries"]if not item["entireDecodedObjectEqual"]]
 for collection in ("workspaces","notebooks","notes","links","versions","attachments"):
  assert {item["id"]for item in expected[collection]}=={item["id"]for item in restored[collection]},collection
 assert restored.get("captureDrafts",[])==expected.get("captureDrafts",[])
 for key in ("workspaces","notebooks","notes","links","versions","aliases","htmlAssets","personalTasks","settings"):
  assert restored[key]==expected[key],key
 assert all(d["path"]=="$.exported_at" or d["path"]=="$.sourceOrigins[0]" or (re.fullmatch(r"\$\.attachments\[\d+\]\.path",d["path"]) is not None)for d in comparison["completeManifestDifferences"]),comparison["completeManifestDifferences"]
 result["freshRestore"]={"wholeNativeDecodedObjectsEqual":True,"allOriginalIDsPresent":True,"allMediaBytesExact":True,"noPendingCaptureInvented":True,"originalCSVDownloadExact":True,"nativeManifestDifferences":comparison["completeManifestDifferences"],"comparison":"006-complete-fresh-restore-comparison.json"}
 page.goto(URL+"/?note="+NOTE4,wait_until="domcontentloaded");body=page.get_by_role("textbox",name="筆記內容",exact=True);body.wait_for();page.wait_for_timeout(800)
 original=body.inner_text();addition="獨立空白工作空間還原後的下一次原生續寫：完整原文、版本、關聯與原始附件仍可繼續使用。"
 body.locator(".bn-inline-content").first.click();body.press("Control+End");body.press("Enter");page.keyboard.insert_text(addition)
 changed=body.inner_text();assert original in changed and addition in changed
 page.keyboard.press("Control+s");page.wait_for_timeout(1000);page.reload(wait_until="domcontentloaded");body.wait_for();page.wait_for_timeout(750)
 assert body.inner_text()==changed
 result["nextEdit"]={"noteId":NOTE4,"beforeFullBody":original,"addition":addition,"afterFullBody":body.inner_text(),"saveReloadExact":True,"status":page.locator(".save-status").evaluate_all("(els)=>els.map(e=>({text:e.innerText,state:e.dataset.state,local:e.dataset.localState,sync:e.dataset.syncState}))")}
 screen(page,"007-restored-next-edit-save-reload")
 next_archive,next_native=export(page,"008-fresh-next-edit-native-full")
 result["nextEditOriginals"]=originals(next_archive)
 compare(restored_archive,next_archive,"009-complete-next-edit-comparison")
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
 result["ownedPortsClosed"]={str(port):not port_open(port)for port in (24466,24467)};result["shared19544Alive"]=port_open(19544);result["dfAfter"]=capacity()
 dump(O/"verification.json",result)
 print(json.dumps({"complete":result["complete"],"failure":result.get("failure"),"ownedPortsClosed":result["ownedPortsClosed"],"output":str(O)},ensure_ascii=False))
