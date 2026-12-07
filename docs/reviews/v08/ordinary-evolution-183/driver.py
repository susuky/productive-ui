from pathlib import Path
import json,sys,traceback,subprocess,os,signal,time,socket
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
D=Path("docs/reviews/v08/ordinary-evolution-183")
E=Path("evidence/v08/ordinary-evolution-183")
A=Path(".artifacts/ordinary-evolution-183")
for p in [E/"native",E/"screens",E/"raw",A]:p.mkdir(parents=True,exist_ok=True)
f=json.loads(Path("docs/reviews/v08/ordinary-cold-180/fixtures.json").read_text())
media=[Path("evidence/v08/ordinary-cold-180")/m["file"] for m in f["media"]]
def dump(name,data):
 path=E/name;path.parent.mkdir(parents=True,exist_ok=True);path.write_text(json.dumps(data,ensure_ascii=False,indent=2));return path
def log(label,data):
 row={"at":datetime.now(timezone.utc).isoformat(),"label":label,"data":data}
 with (E/"events.jsonl").open("a") as out:out.write(json.dumps(row,ensure_ascii=False)+"\n")
 print(json.dumps(row,ensure_ascii=False),flush=True)
def value(loc,name):
 text=loc.input_value();(E/"raw"/(name+".txt")).write_text(text);return text
def write(page,loc,text):
 loc.focus();page.keyboard.press("Control+A")
 for index,part in enumerate(text.split("\n\n")):page.keyboard.insert_text(("\n\n" if index else "")+part)
def undo(page,loc,original,name):
 write(page,loc,f["undoReplacement"]);replacement=value(loc,name+"-replacement")
 page.keyboard.press("Control+Z");a=value(loc,name+"-undo")
 page.keyboard.press("Control+Shift+Z");b=value(loc,name+"-redo")
 page.keyboard.press("Control+Z");c=value(loc,name+"-restored")
 report={"replacement":replacement==f["undoReplacement"],"undo":a==original,"redo":b==f["undoReplacement"],"restored":c==original}
 dump("raw/"+name+"-undo.json",report);log(name+"-undo",report);assert all(report.values()),report
def choose(page,button,files):
 with page.expect_file_chooser() as fc:button.click()
 fc.value.set_files([str(x) for x in files])
def sw_export(page,name):
 menu=page.locator(".demo-options")
 if not menu.get_attribute("open")=="" :page.locator(".demo-options>summary").click()
 with page.expect_download() as download:page.get_by_role("button",name="Export workspace",exact=True).click()
 path=E/"native"/(name+".json");download.value.save_as(str(path));log("export",{"name":name,"bytes":path.stat().st_size});return path
def bk_data(page):
 if page.locator("#backupFile").is_visible():return
 if page.locator("#modal").get_attribute("open") is not None:page.get_by_role("button",name="關閉",exact=True).click()
 page.get_by_role("button",name="書目管理",exact=True).click()
 page.get_by_role("button",name="資料與移轉",exact=True).click()
def bk_export(page,name):
 bk_data(page)
 with page.expect_download() as download:page.get_by_role("button",name="匯出全部資料",exact=True).click()
 path=E/"native"/(name+".json");download.value.save_as(str(path));log("export",{"name":name,"bytes":path.stat().st_size});return path
def sw_import(page,path):
 if page.locator(".demo-options").get_attribute("open") is None:page.locator(".demo-options>summary").click()
 choose(page,page.get_by_role("button",name="Import workspace",exact=True),[path])
 page.locator("#confirm-notes-import").click();page.wait_for_function("!document.querySelector('#notes-import-dialog').open")
def bk_import(page,path):
 bk_data(page);page.locator("#backupFile").set_input_files(str(path))
 page.get_by_role("button",name="匯入並取代",exact=True).click()
 page.get_by_text("資料已匯入。書目、預留與草稿都已接續。",exact=True).wait_for()
def sw_open(page,title=None):
 page.locator('[data-scene="editor"]:visible').first.click()
 if title:page.locator(".note-row").filter(has_text=title).click()
 if page.locator("#preview-note").get_attribute("aria-pressed")=="true":page.locator("#preview-note").click()
def bk_open(page,title):
 if page.locator("#modal").get_attribute("open") is not None:page.get_by_role("button",name="關閉",exact=True).click()
 page.get_by_role("button",name="書目管理",exact=True).click()
 page.locator(".manager-row").filter(has=page.get_by_role("heading",name=title,exact=True)).get_by_role("button").click()
def attach_sw(page,files,count):
 if not page.locator("#attach-note-image").is_visible():page.locator(".notes-data-menu>summary").click()
 choose(page,page.locator("#attach-note-image"),files)
 page.wait_for_function("(n)=>document.querySelectorAll('#note-images img').length===n&&[...document.querySelectorAll('#note-images img')].every(i=>i.complete&&i.naturalWidth>0)",arg=count)
 log("native-document-upload",{"files":[str(x) for x in files],"renderedCount":count})
def attach_bk(page,file):
 choose(page,page.locator('[data-action="upload-cover"]'),[file])
 page.wait_for_function("()=>document.querySelector('#editBookCover')?.value==='uploaded'&&document.querySelector('.cover-editor-preview img')?.naturalWidth>0")
 page.wait_for_function("()=>document.querySelector('#draftState')?.textContent==='草稿已留在這台電腦'")
 log("native-cover-upload",{"file":str(file),"visibleFilename":page.locator(".cover-original").inner_text()})
def shot(page,name):
 page.screenshot(path=str(E/"screens"/(name+".jpg")),quality=86)
 log("screenshot",{"name":name,"viewport":page.viewport_size,"url":page.url})
def start_server(port=24387):
 global server
 handle=(E/"server.log").open("a")
 server=subprocess.Popen(["/home/nvidia/ping/markword/.venv/bin/python","-m","http.server",str(port),"--bind","127.0.0.1","--directory","docs"],stdout=handle,stderr=subprocess.STDOUT)
 for _ in range(30):
  sock=socket.socket();opened=sock.connect_ex(("127.0.0.1",port))==0;sock.close()
  if opened:break
  time.sleep(.1)
 log("server-start",{"pid":server.pid,"port":port})
def new_context(name,offline=False):
 ctx=pw.chromium.launch_persistent_context(str(A/name),executable_path="/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",headless=True,viewport={"width":1440,"height":1000},accept_downloads=True,args=["--disable-dev-shm-usage"])
 ctx.set_offline(offline);ctx.set_default_timeout(10000)
 page=ctx.pages[0]
 log("browser-start",{"name":name,"url":page.url,"online":page.evaluate("navigator.onLine"),"version":ctx.browser.version})
 page.on("pageerror",lambda error:log("pageerror",str(error)))
 return ctx
pw=sync_playwright().start();server=None;contexts=[]
urls={"sw":"http://127.0.0.1:24387/studies/stillwork/refinement-52/demo/index.html","bk":"http://127.0.0.1:24387/studies/plain-brief-bookshop/refinement-15/index.html"}
log("driver-ready",{"pid":os.getpid()})
for line in sys.stdin:
 try:
  request=json.loads(line);log("command",request);exec(request["code"],globals());log("done",{"id":request["id"]})
 except Exception as error:
  log("error",{"id":request.get("id"),"error":str(error),"trace":traceback.format_exc()})
  for key in ["sw","bk"]:
   try:shot(globals()[key],request["id"]+"-failure-"+key)
   except:pass
for ctx in contexts:
 try:ctx.close()
 except:pass
if server:server.terminate();server.wait()
pw.stop()
