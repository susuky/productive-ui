#!/usr/bin/env python3
import json, os, socket, subprocess, time, traceback, urllib.request, zipfile
from datetime import datetime, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright

R=Path("/home/nvidia/ping/productive-ui")
D=R/"docs/reviews/v08/kanso-evolution-198"
E=R/"evidence/v08/kanso-evolution-198"
W=R/".artifacts/kanso-evolution-198"
O=E/"baseline-native"
CHROME="/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
URL="http://127.0.0.1:24430"
NOTE2="6a36744b-a7d2-44b8-8cf2-874217c3d207"
ORIGINAL="這段文字寫完後，我想選取全部再重新起草。"
REWRITE="重新起草的第一段，應該直接從這句話開始。"
APPEND="198 現行基線離線續寫：重新開啟整個瀏覽器與關閉伺服器後，保留完整訪談原文並在這裡繼續。"
PROFILE=W/"baseline-profile"
DATA=W/"baseline-runtime"
events=[]
result={"at":datetime.now(timezone.utc).isoformat(),"build":"current on-disk E2 deployment snapshot","origin":URL,"complete":False,"findings":{},"screens":[],"events":events}
def dump(p,v): p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+"\n")
def event(action,**v):
    item={"at":datetime.now(timezone.utc).isoformat(),"action":action,**v};events.append(item);dump(O/"progress.json",result)
def port_open(port):
    with socket.socket() as s: return s.connect_ex(("127.0.0.1",port))==0
def capacity():
    v=subprocess.check_output(["df","-P","/"],text=True); assert int(v.splitlines()[1].split()[4][:-1])<80,v; return v
def snap(page,name):
    page.screenshot(path=str(O/(name+".png")),full_page=False)
    body=page.locator("body").inner_text()
    (O/(name+".txt")).write_text(body)
    result["screens"].append(name+".png")
    return body
def settings(page):
    page.get_by_role("button",name="設定",exact=True).first.click()
    dlg=page.get_by_role("dialog",name="設定",exact=True);dlg.wait_for();return dlg
def close_dialog(dlg):
    dlg.get_by_role("button",name="關閉",exact=True).click()
def export(page,name):
    dlg=settings(page)
    with page.expect_download(timeout=120000) as info: dlg.get_by_role("button",name="匯出工作空間",exact=True).click()
    file=O/(name+".zip");info.value.save_as(str(file))
    close_dialog(dlg)
    with zipfile.ZipFile(file) as z:
        manifest=json.loads(z.read("workspace.json"));dump(O/(name+"-workspace.json"),manifest)
        entries=[{"path":i.filename,"bytes":i.file_size} for i in z.infolist()]
    event("native-export",file=str(file.relative_to(R)),bytes=file.stat().st_size,entries=entries)
    return manifest
def status(page):
    return page.locator(".save-status").evaluate_all("(els)=>els.map(e=>({text:e.innerText,state:e.dataset.state,local:e.dataset.localState,sync:e.dataset.syncState,title:e.title}))")
def create_context(p,offline=False):
    context=p.chromium.launch_persistent_context(str(PROFILE),executable_path=CHROME,headless=True,viewport={"width":1440,"height":1000},accept_downloads=True,args=["--no-sandbox","--disable-dev-shm-usage"])
    context.set_default_timeout(25000)
    page=context.pages[0] if context.pages else context.new_page()
    page.goto("about:blank")
    if offline: context.set_offline(True)
    event("chrome-created",offlineBeforeFirstNavigation=offline,initialURL=page.url)
    page.on("pageerror",lambda err: (O/"page-errors.log").open("a").write(str(err)+"\n"))
    return context,page
def terminate_server(server):
    if server and server.poll() is None:
        server.terminate()
        try: server.wait(timeout=25)
        except subprocess.TimeoutExpired: server.kill();server.wait(timeout=10)
    event("owned-server-stopped",pid=server.pid if server else None,exit=server.returncode if server else None,ports={str(n):port_open(n) for n in (24430,24431)})
def start_server():
    for port in (24430,24431): assert not port_open(port),f"Owned port {port} already occupied"
    DATA.mkdir()
    runtime=D/"runtime-entry.mjs"
    assert runtime.is_file(),runtime
    env=os.environ.copy()
    env.update({"KANSO_DIST_DIR":str(W/"dist-baseline"),"DATA_DIR":str(DATA),"KANSO_ACCESS_TOKEN":"","NODE_ENV":"production","DOTENV_CONFIG_PATH":str(W/"no-dotenv-file")})
    log=(O/"server.log").open("w")
    server=subprocess.Popen(["node",str(runtime),str(DATA),"24430","24431"],cwd=W,env=env,stdout=log,stderr=subprocess.STDOUT)
    for _ in range(200):
        if server.poll() is not None: raise RuntimeError("Owned runtime exited: "+(O/"server.log").read_text())
        if port_open(24430) and port_open(24431): break
        time.sleep(.1)
    else: raise TimeoutError("Owned runtime not ready")
    event("owned-server-started",pid=server.pid,ports=[24430,24431],data=str(DATA),df=capacity())
    return server
O.mkdir(exist_ok=False)
server=None;context=None
try:
    result["dfBefore"]=capacity()
    # Read only the current default runtime's public HTML; no auth, session, or data calls.
    try:
        with urllib.request.urlopen("http://127.0.0.1:4310/",timeout=3) as response:
            html=response.read().decode();(O/"actual-default-entry.html").write_text(html)
            result["actualDefaultEntry"]={"url":"http://127.0.0.1:4310/","status":response.status,"containsE2":"index-E2sqrpv6.js" in html}
    except Exception as error: result["actualDefaultEntry"]={"url":"http://127.0.0.1:4310/","observation":str(error)}
    server=start_server()
    with sync_playwright() as p:
        context,page=create_context(p)
        page.goto(URL,wait_until="domcontentloaded")
        page.get_by_role("button",name="設定",exact=True).first.wait_for()
        snap(page,"001-empty-current")
        dlg=settings(page)
        with page.expect_file_chooser() as chosen: dlg.get_by_role("button",name="匯入檔案",exact=True).click()
        chosen.value.set_files(str(E/"fixtures/baseline-native-full.zip"))
        page.get_by_text("匯入完成",exact=False).first.wait_for(timeout=120000)
        event("full-original-native-import",archive="fixtures/baseline-native-full.zip")
        if dlg.is_visible(): close_dialog(dlg)
        page.goto(URL+"/?note="+NOTE2,wait_until="domcontentloaded")
        body=page.get_by_role("textbox",name="筆記內容",exact=True)
        body.wait_for();page.wait_for_timeout(1200)
        snap(page,"002-original-workspace")
        export(page,"003-original-imported-full")
        page.get_by_role("button",name="快速記錄",exact=True).first.click()
        capture=page.get_by_role("dialog",name="快速記錄",exact=True);capture.wait_for()
        with zipfile.ZipFile(E/"fixtures/baseline-native-full.zip") as z: original=json.loads(z.read("workspace.json"))
        draft=original["captureDrafts"][0]
        capture_text=capture.get_by_role("textbox",name="快速記錄內容",exact=True).input_value()
        assert capture_text==draft["data"]["text"],"Original pending full text changed"
        assert "capture-doorway.txt" in capture.inner_text()
        result["originalCapture"]={"text":capture_text,"nativeTextExact":True,"ui":capture.inner_text(),"stored":draft}
        snap(page,"004-original-pending-capture")
        close_dialog(capture)
        page.get_by_role("button",name="新增筆記",exact=True).first.click()
        title=page.get_by_role("textbox",name="筆記標題",exact=True);title.wait_for()
        title.fill("空白重寫的操作檢查");title.press("Tab")
        body=page.get_by_role("textbox",name="筆記內容",exact=True);body.click()
        page.keyboard.insert_text(ORIGINAL);page.wait_for_timeout(400)
        body.press("Control+a");body.press("Backspace");page.wait_for_timeout(500)
        cleared={"text":body.inner_text(),"html":body.inner_html(),"emptyTargets":body.locator('a[href="/?note="]').count()}
        snap(page,"005-native-selectall-backspace")
        body.press("Control+z");page.wait_for_timeout(300)
        undone={"text":body.inner_text(),"html":body.inner_html()};assert ORIGINAL in undone["text"]
        body.press("Control+Shift+z");page.wait_for_timeout(300)
        redone={"text":body.inner_text(),"html":body.inner_html()}
        page.keyboard.insert_text(REWRITE);page.keyboard.press("Control+s");page.wait_for_timeout(1600)
        rewrite_url=page.url
        snap(page,"006-rewrite-native-save")
        page.reload(wait_until="domcontentloaded");body.wait_for();page.wait_for_timeout(1000)
        reloaded={"text":body.inner_text(),"html":body.inner_html(),"emptyTargets":body.locator('a[href="/?note="]').count()}
        result["findings"]["emptyTarget"]={"cleared":cleared,"undo":undone,"redo":redone,"afterNativeSaveReload":reloaded,"url":rewrite_url}
        snap(page,"007-rewrite-reload")
        export(page,"008-after-clear-repro-full")
        dlg=settings(page);dlg.get_by_role("button",name="離線下載",exact=True).click()
        offline=page.get_by_role("dialog",name="離線下載",exact=True)
        offline.get_by_role("combobox",name="離線下載範圍",exact=True).select_option("workspace")
        offline.get_by_role("button",name="下載",exact=True).click()
        offline.locator(".offline-pack").filter(has_text="已下載").first.wait_for(timeout=150000)
        result["downloadedWorkspace"]=offline.inner_text();snap(page,"009-full-native-offline-download")
        close_dialog(offline)
        page.goto(URL+"/?note="+NOTE2,wait_until="domcontentloaded");body.wait_for()
        page.wait_for_timeout(1500)
        result["cacheStateBeforeClosure"]=page.evaluate("async()=>({controller:navigator.serviceWorker.controller?.scriptURL,caches:await caches.keys(),online:navigator.onLine})")
        context.close();context=None;event("whole-first-chrome-closed")
        terminate_server(server);server=None
        assert not port_open(24430) and not port_open(24431)
        context,page=create_context(p,offline=True)
        page.goto(URL+"/?note="+NOTE2,wait_until="domcontentloaded")
        body=page.get_by_role("textbox",name="筆記內容",exact=True);body.wait_for();page.wait_for_timeout(800)
        original_body=body.inner_text()
        result["cold"]={"serverPortsClosed":True,"offlineBeforeFirstNavigation":True,"initialStatus":status(page),"originalBody":original_body}
        snap(page,"010-cold-offline-initial")
        body.click();body.press("Control+End");body.press("Enter");page.keyboard.insert_text(APPEND)
        page.keyboard.press("Control+s");page.wait_for_timeout(1200)
        before_reload=body.inner_text();assert APPEND in before_reload
        page.reload(wait_until="domcontentloaded");body.wait_for();page.wait_for_timeout(1000)
        after_reload=body.inner_text()
        assert APPEND in after_reload
        result["findings"]["offlineSyncFeedback"]={"status":status(page),"beforeReload":before_reload,"afterReload":after_reload,"fullTextSame":before_reload==after_reload}
        snap(page,"011-cold-offline-save-reload")
        page.get_by_role("button",name="快速記錄",exact=True).first.click()
        capture=page.get_by_role("dialog",name="快速記錄",exact=True);capture.wait_for()
        assert capture.get_by_role("textbox",name="快速記錄內容",exact=True).input_value()==draft["data"]["text"]
        save=capture.get_by_role("button",name="儲存",exact=True)
        result["findings"]["offlineOriginalAttachmentCapture"]={"saveDisabled":save.is_disabled(),"text":capture.inner_text(),"fullOriginalDraft":draft,"url":page.url}
        snap(page,"012-cold-original-capture")
        page.set_viewport_size({"width":390,"height":844});snap(page,"013-cold-capture-phone")
        close_dialog(capture)
        page.set_viewport_size({"width":1440,"height":1000})
        export(page,"014-cold-offline-full")
        result["complete"]=True
        context.close();context=None;event("whole-second-chrome-closed")
except Exception:
    result["failure"]=traceback.format_exc()
    if context:
        try: snap(context.pages[0],"failure-final")
        except Exception: pass
    raise
finally:
    if context:
        try: context.close();event("owned-chrome-closed-after-failure")
        except Exception as error: result["chromeCleanupError"]=str(error)
    if server: terminate_server(server)
    result["dfAfter"]=capacity()
    result["ownedPortsClosed"]={str(n):not port_open(n) for n in (24430,24431)}
    result["shared19544Alive"]=port_open(19544)
    dump(O/"verification.json",result)
    print(json.dumps({"complete":result["complete"],"output":str(O),"failure":result.get("failure"),"ownedPortsClosed":result["ownedPortsClosed"]},ensure_ascii=False),flush=True)
