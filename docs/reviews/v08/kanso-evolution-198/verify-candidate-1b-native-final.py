#!/usr/bin/env python3
import json, os, socket, subprocess, time, traceback, urllib.request, zipfile, shutil
from datetime import datetime, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright

R=Path("/home/nvidia/ping/productive-ui")
D=R/"docs/reviews/v08/kanso-evolution-198"
E=R/"evidence/v08/kanso-evolution-198"
W=R/".artifacts/kanso-evolution-198"
O=E/"candidate-1b-native"
CHROME="/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
URL="http://127.0.0.1:24432"
NOTE2="6a36744b-a7d2-44b8-8cf2-874217c3d207"
ORIGINAL="這段文字寫完後，我想選取全部再重新起草。"
REWRITE="重新起草的第一段，應該直接從這句話開始。"
APPEND="198 現行基線離線續寫：重新開啟整個瀏覽器與關閉伺服器後，保留完整訪談原文並在這裡繼續。"
PROFILE=W/"candidate-1b-profile"
DATA=W/"candidate-1b-runtime"
events=[]
result={"at":datetime.now(timezone.utc).isoformat(),"build":"isolated candidate-1b from frozen current E2 plus observed capture-owner repair","origin":URL,"complete":False,"findings":{},"screens":[],"events":events}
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
    if dlg.is_visible(): close_dialog(dlg)
    with zipfile.ZipFile(file) as z:
        manifest=json.loads(z.read("workspace.json"));dump(O/(name+"-workspace.json"),manifest)
        entries=[{"path":i.filename,"bytes":i.file_size} for i in z.infolist()]
    event("native-export",file=str(file.relative_to(R)),bytes=file.stat().st_size,entries=entries)
    return manifest
def status(page):
    return page.locator(".save-status").evaluate_all("(els)=>els.map(e=>({text:e.innerText,state:e.dataset.state,local:e.dataset.localState,sync:e.dataset.syncState,title:e.title}))")
def create_context(p,offline=False):
    context=p.chromium.launch_persistent_context(str(PROFILE),executable_path=CHROME,headless=True,viewport={"width":1440,"height":1000},accept_downloads=True,ignore_default_args=["--disable-extensions"],args=["--no-sandbox","--disable-dev-shm-usage","--disable-extensions-except="+str(zoom_extension()),"--load-extension="+str(zoom_extension())])
    register_zoom_extension(context)
    context.set_default_timeout(25000)
    page=context.pages[0] if context.pages else context.new_page()
    raw_initial_urls=[item.url for item in context.pages]
    assert all(address in ("about:blank","chrome://newtab/","chrome://new-tab-page/") for address in raw_initial_urls),raw_initial_urls
    page.goto("about:blank")
    if offline: context.set_offline(True)
    event("chrome-created",offlineBeforeFirstNavigation=offline,initialURL=page.url,rawInitialURLs=raw_initial_urls)
    page.on("pageerror",lambda err: (O/"page-errors.log").open("a").write(str(err)+"\n"))
    return context,page
def terminate_server(server):
    if server and server.poll() is None:
        server.terminate()
        try: server.wait(timeout=25)
        except subprocess.TimeoutExpired: server.kill();server.wait(timeout=10)
    event("owned-server-stopped",pid=server.pid if server else None,exit=server.returncode if server else None,ports={str(n):port_open(n) for n in (24432,24433)})
def start_server():
    for port in (24432,24433): assert not port_open(port),f"Owned port {port} already occupied"
    assert DATA.is_dir()
    runtime=D/"runtime-entry.mjs"
    assert runtime.is_file(),runtime
    env=os.environ.copy()
    env.update({"KANSO_DIST_DIR":str(W/"source-candidate-1b/dist"),"DATA_DIR":str(DATA),"KANSO_ACCESS_TOKEN":"","NODE_ENV":"production","DOTENV_CONFIG_PATH":str(W/"no-dotenv-file")})
    log=(O/"server.log").open("w")
    server=subprocess.Popen(["node",str(runtime),str(DATA),"24432","24433"],cwd=W,env=env,stdout=log,stderr=subprocess.STDOUT)
    for _ in range(200):
        if server.poll() is not None: raise RuntimeError("Owned runtime exited: "+(O/"server.log").read_text())
        if port_open(24432) and port_open(24433): break
        time.sleep(.1)
    else: raise TimeoutError("Owned runtime not ready")
    event("owned-server-started",pid=server.pid,ports=[24432,24433],data=str(DATA),df=capacity())
    return server


def zoom_extension():
    extension=W/"native-zoom-extension";extension.mkdir(exist_ok=True)
    files={
      "manifest.json":json.dumps({"manifest_version":3,"name":"Kanso198 native Chrome zoom evidence","version":"1.0","permissions":["tabs"],"background":{"service_worker":"background.js"}}),
      "background.js":"chrome.runtime.onInstalled.addListener(()=>{});chrome.runtime.onStartup.addListener(()=>{});\n",
      "zoom.html":"<!doctype html><meta charset=utf-8><title>Native Chrome zoom evidence</title>\n",
    }
    for name,value in files.items():
        path=extension/name
        if path.exists():assert path.read_text()==value
        else:path.write_text(value)
    return extension

def register_zoom_extension(context):
    worker=next((item for item in context.service_workers if item.url.startswith("chrome-extension://")),None)
    if worker is None:worker=context.wait_for_event("serviceworker",timeout=20000)
    assert worker.url.startswith("chrome-extension://")
    context._kanso198_extension_origin=worker.url.rsplit("/",1)[0]

def native_chrome_zoom(page,factor):
    helper=page.context.new_page()
    try:
        helper.goto(page.context._kanso198_extension_origin+"/zoom.html",wait_until="domcontentloaded")
        result=helper.evaluate("""async ({url,factor})=>{
          const tabs=await chrome.tabs.query({});
          const target=tabs.find(tab=>tab.url===url);
          if(!target)throw new Error('Owned target tab was not found');
          await chrome.tabs.setZoom(target.id,factor);
          return {targetURL:target.url,zoom:await chrome.tabs.getZoom(target.id),settings:await chrome.tabs.getZoomSettings(target.id)};
        }""",{"url":page.url,"factor":factor})
    finally:helper.close()
    page.bring_to_front();page.wait_for_timeout(500)
    assert result["zoom"]==factor,result
    result["viewport"]=page.evaluate("()=>({innerWidth,innerHeight,outerWidth,outerHeight,dpr:devicePixelRatio,visualScale:visualViewport.scale,rootFont:getComputedStyle(document.documentElement).fontSize,rootZoom:getComputedStyle(document.documentElement).zoom})")
    return result

def capture_layout(page, directory, label):
    directory.mkdir(exist_ok=True)
    records=[]
    original=page.get_by_role("textbox",name="快速記錄內容",exact=True).input_value()
    for width,height in ((1440,1000),(390,844),(320,568)):
        page.set_viewport_size({"width":width,"height":height})
        page.wait_for_timeout(450)
        field=page.get_by_role("textbox",name="快速記錄內容",exact=True)
        field.click();field.press("Control+End")
        normal=page.evaluate("""() => {
          const box=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,right:r.right}};
          const dialog=document.querySelector('dialog.capture-modal[open]'), field=dialog.querySelector('textarea'), footer=dialog.querySelector('footer');
          return {rootFont:getComputedStyle(document.documentElement).fontSize,rootZoom:getComputedStyle(document.documentElement).zoom,
            width:innerWidth,height:innerHeight,dpr:devicePixelRatio,visualScale:visualViewport.scale,
            scrollWidth:document.documentElement.scrollWidth,dialog:box(dialog),field:box(field),footer:box(footer),value:field.value,
            fieldScrollTop:field.scrollTop,fieldScrollHeight:field.scrollHeight,fieldClientHeight:field.clientHeight,
            saveDisabled:footer.querySelector('button.primary-button').disabled};
        }""")
        assert normal["rootFont"]=="16px" and normal["rootZoom"]=="1"
        page.screenshot(path=str(directory/f"{label}-normal-{width}.png"))
        sample=page.evaluate("""() => {
          const path=e=>{let parts=[];while(e&&e!==document.documentElement){const p=e.parentElement;if(!p)break;
            const same=[...p.children].filter(n=>n.tagName===e.tagName);parts.unshift(e.tagName.toLowerCase()+':nth-of-type('+(same.indexOf(e)+1)+')');e=p;}return 'html>'+parts.join('>')};
          return [...document.body.querySelectorAll('*'),document.body].filter(e=>e instanceof HTMLElement&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden')
            .map(e=>{const s=getComputedStyle(e);return {selector:path(e),font:parseFloat(s.fontSize),lineHeight:s.lineHeight,tag:e.tagName,text:e.getAttribute('aria-label')||e.textContent?.slice(0,70)||''}});
        }""")
        rules=["html{font-size:16px!important;zoom:1!important}"]
        for item in sample:
            line=item["lineHeight"]
            finite=line.endswith("px")
            css=item["selector"]+"{font-size:"+str(item["font"]*2)+"px!important;"
            if finite: css+="line-height:"+str(float(line[:-2])*2)+"px!important;"
            rules.append(css+"}")
        page.add_style_tag(content="\n".join(rules)).evaluate("(e)=>e.id='kanso198-text2x-probe'")
        page.wait_for_timeout(550)
        field.click();field.press("Control+End")
        after=page.evaluate("""sample => {
          const box=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,right:r.right}};
          const dialog=document.querySelector('dialog.capture-modal[open]'),field=dialog.querySelector('textarea'),footer=dialog.querySelector('footer');
          return {rootFont:getComputedStyle(document.documentElement).fontSize,rootZoom:getComputedStyle(document.documentElement).zoom,
            width:innerWidth,height:innerHeight,dpr:devicePixelRatio,visualScale:visualViewport.scale,
            scrollWidth:document.documentElement.scrollWidth,dialog:box(dialog),field:box(field),footer:box(footer),
            fieldScrollTop:field.scrollTop,fieldScrollHeight:field.scrollHeight,fieldClientHeight:field.clientHeight,focused:document.activeElement===field,
            fonts:sample.map(item=>{const e=document.querySelector(item.selector);if(!e)return {...item,missing:true};const s=getComputedStyle(e);
              return {...item,afterFont:parseFloat(s.fontSize),afterLineHeight:s.lineHeight}})};
        }""",sample)
        mismatches=[]
        for item in after["fonts"]:
            if item.get("missing"):mismatches.append(item);continue
            if abs(item["afterFont"]-item["font"]*2)>.05:mismatches.append(item)
            if item["lineHeight"].endswith("px") and abs(float(item["afterLineHeight"][:-2])-float(item["lineHeight"][:-2])*2)>.15:mismatches.append(item)
        after["fontMismatches"]=mismatches
        assert after["rootFont"]=="16px" and after["rootZoom"]=="1"
        assert not mismatches,json.dumps(mismatches[:3],ensure_ascii=False)
        assert field.input_value()==original
        page.screenshot(path=str(directory/f"{label}-text2x-{width}.png"))
        records.append({"viewport":{"width":width,"height":height},"normal":normal,"text2x":after})
        page.evaluate("document.getElementById('kanso198-text2x-probe').remove()")
    page.set_viewport_size({"width":1440,"height":1000});page.wait_for_timeout(350)
    chrome_zoom=native_chrome_zoom(page,2)
    page.get_by_role("textbox",name="快速記錄內容",exact=True).click()
    page.get_by_role("textbox",name="快速記錄內容",exact=True).press("Control+End")
    assert page.get_by_role("textbox",name="快速記錄內容",exact=True).input_value()==original
    page.screenshot(path=str(directory/f"{label}-chrome200-1440.png"))
    chrome_zoom["reset"]=native_chrome_zoom(page,1)
    (directory/"measurements.json").write_text(json.dumps({"label":label,"fullOriginalValue":original,"cases":records,"nativeChrome200":chrome_zoom},ensure_ascii=False,indent=2)+"\n")
    return {"cases":len(records),"normalAndText2xFrames":len(records)*2,"fontMismatches":sum(len(r["text2x"]["fontMismatches"]) for r in records),"nativeChromeZoom":chrome_zoom["zoom"],"path":str(directory.relative_to(R))}

O.mkdir(exist_ok=False)
assert json.loads((E/"candidate-1b-build.json").read_text())["complete"]
prior=json.loads((E/"candidate-1a-native/verification.json").read_text())
result["precedingRun"]="evidence/v08/kanso-evolution-198/candidate-1a-native/verification.json"
result["findings"]=prior["findings"]
result["retainedFailures"]=["candidate-1a-native/verification.json","candidate-1a-native-continuation/verification.json","candidate-1a-capture-diagnosis/verification.json"]
assert not PROFILE.exists() and not DATA.exists()
shutil.copytree(W/"candidate-1a-profile",PROFILE,symlinks=True)
shutil.copytree(W/"candidate-1a-runtime",DATA,symlinks=True)
result["preservedFailedProfile"]=str((W/"candidate-1a-profile").relative_to(R))
result["copiedOwnedClosedState"]={"profile":str(PROFILE.relative_to(R)),"runtime":str(DATA.relative_to(R))}
server=None;context=None;p=None
try:
    result["dfBefore"]=capacity()
    server=start_server();p=sync_playwright().start()
    context,page=create_context(p)
    page.goto(URL+"/?note="+NOTE2,wait_until="domcontentloaded")
    page.get_by_role("textbox",name="筆記內容",exact=True).wait_for()
    page.wait_for_function("""async()=>{if(!navigator.serviceWorker.controller)return false;
      try{const response=await fetch('/__capture/clients',{cache:'no-store'});if(!response.headers.get('content-type')?.includes('application/json'))return false;
        const clients=await response.json();return !!clients.current&&clients.active.includes(clients.current)}catch{return false}}""",timeout=60000)
    result["updatedWorker"]=page.evaluate("async()=>({controller:navigator.serviceWorker.controller.scriptURL,clients:await(await fetch('/__capture/clients',{cache:'no-store'})).json(),scripts:[...document.scripts].map(script=>script.src)})")
    assert "index-ZxfXxiZl.js" not in json.dumps(result["updatedWorker"]["scripts"])
    event("native-owned-app-worker-updated-without-storage-clear",**result["updatedWorker"])
    # The unchanged non-SW host path must keep ordinary native draft recovery usable.
    no_sw_browser=p.chromium.launch(executable_path=CHROME,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
    no_sw=no_sw_browser.new_context(service_workers="block",viewport={"width":1440,"height":1000},accept_downloads=True)
    try:
        ns=no_sw.new_page();ns.goto(URL+"/?note="+NOTE2,wait_until="domcontentloaded")
        ns.get_by_role("button",name="快速記錄",exact=True).first.click()
        nc=ns.get_by_role("dialog",name="快速記錄",exact=True);nc.wait_for()
        with zipfile.ZipFile(E/"fixtures/baseline-native-full.zip") as z:original=json.loads(z.read("workspace.json"))
        original_draft=original["captureDrafts"][0];nf=nc.get_by_role("textbox",name="快速記錄內容",exact=True)
        nf.click();ns.keyboard.insert_text(original_draft["data"]["text"])
        nf.press("Control+z");assert nf.input_value()==""
        nf.press("Control+y");assert nf.input_value()==original_draft["data"]["text"]
        with ns.expect_file_chooser()as chooser:nc.get_by_role("button",name="附加檔案",exact=True).click()
        chooser.value.set_files(str(E/"fixtures/capture-doorway.txt"))
        assert "capture-doorway.txt" in nc.inner_text()
        close_dialog(nc);ns.reload(wait_until="domcontentloaded")
        ns.get_by_role("button",name="快速記錄",exact=True).first.click();nc.wait_for()
        assert nf.input_value()==original_draft["data"]["text"] and "capture-doorway.txt"in nc.inner_text()
        assert ns.evaluate("navigator.serviceWorker?.controller===null")
        snap(ns,"001-no-sw-original-native-draft-reload")
        result["noSW"]={"controller":None,"fullOriginalText":nf.input_value(),"fileNames":nc.locator(".capture-files li").all_inner_texts(),"nativeWholeUndoRedo":True,"samePageReloadRecovered":True}
        close_dialog(nc);ns_native=export(ns,"002-no-sw-native-pending-full")
        ns_drafts=ns_native["captureDrafts"];assert len(ns_drafts)==1 and ns_drafts[0]["data"]["text"]==original_draft["data"]["text"]
        with zipfile.ZipFile(O/"002-no-sw-native-pending-full.zip")as z:
            assert z.read(ns_drafts[0]["files"][0]["path"])==(E/"fixtures/capture-doorway.txt").read_bytes()
        result["noSW"]["completePendingObject"]=ns_drafts[0];result["noSW"]["originalTXTBytesExact"]=True
    finally:
        no_sw.close();no_sw_browser.close()
    # Refresh the existing complete pack through its native control, so its stored
    # index.html contains the updated app as well as the already updated SW.
    dlg=settings(page);dlg.get_by_role("button",name="離線下載",exact=True).click()
    offline=page.get_by_role("dialog",name="離線下載",exact=True);offline.wait_for()
    offline.get_by_role("combobox",name="離線下載範圍",exact=True).select_option("workspace")
    offline.get_by_role("button",name="下載",exact=True).click()
    page.wait_for_function("()=>{const d=document.querySelector('dialog[open] .offline-download-form');return d&&d.querySelector('button')&&!d.querySelector('button').disabled}",timeout=150000)
    offline.locator(".offline-pack").filter(has_text="已下載").first.wait_for(timeout=150000)
    assert offline.locator('[role="alert"]').count()==0,offline.inner_text()
    result["updatedCompleteOfflinePack"]=offline.inner_text();snap(page,"002b-native-updated-complete-pack")
    close_dialog(offline)
    context.close();context=None;event("whole-updated-chrome-closed")
    terminate_server(server);server=None
    context,page=create_context(p,offline=True)
    page.goto(URL+"/?note="+NOTE2,wait_until="domcontentloaded")
    capture=page.get_by_role("dialog",name="快速記錄",exact=True)
    try:capture.wait_for(timeout=2000)
    except Exception:page.get_by_role("button",name="快速記錄",exact=True).first.click();capture.wait_for()
    with zipfile.ZipFile(E/"fixtures/baseline-native-full.zip")as z:original=json.loads(z.read("workspace.json"))
    draft=original["captureDrafts"][0];field=capture.get_by_role("textbox",name="快速記錄內容",exact=True)
    assert field.input_value()==draft["data"]["text"] and "capture-doorway.txt" in capture.inner_text()
    assert capture.get_by_role("button",name="儲存",exact=True).is_enabled()
    result["originalStaleOwnerRecovered"]={"fullOriginalText":field.input_value(),"files":capture.locator(".capture-files li").all_inner_texts(),"nativeNotebookId":capture.locator(".notebook-select").get_attribute("data-notebook-id"),"clients":page.evaluate("async()=>await(await fetch('/__capture/clients',{cache:'no-store'})).json()")}
    assert result["originalStaleOwnerRecovered"]["nativeNotebookId"]==draft["data"]["notebookId"]
    snap(page,"003-original-pending-recovered-after-whole-cold")
    # A second live tab keeps a separate complete draft; it must not claim this one.
    other=context.new_page();other.goto(URL+"/?note="+NOTE2,wait_until="domcontentloaded")
    other.get_by_role("button",name="快速記錄",exact=True).first.click()
    oc=other.get_by_role("dialog",name="快速記錄",exact=True);oc.wait_for()
    of=oc.get_by_role("textbox",name="快速記錄內容",exact=True)
    assert of.input_value()=="" and oc.locator(".capture-files li").count()==0
    of.click();other.keyboard.insert_text(draft["data"]["text"])
    with other.expect_file_chooser()as chooser:oc.get_by_role("button",name="附加檔案",exact=True).click()
    chooser.value.set_files(str(E/"fixtures/material-budget.csv"))
    assert field.input_value()==draft["data"]["text"] and "capture-doorway.txt"in capture.inner_text()
    assert "material-budget.csv"in oc.inner_text() and "capture-doorway.txt"not in oc.inner_text()
    result["activeSecondTab"]={"firstFullText":field.input_value(),"firstFileNames":capture.locator(".capture-files li").all_inner_texts(),"secondFullText":of.input_value(),"secondFileNames":oc.locator(".capture-files li").all_inner_texts(),"clients":other.evaluate("async()=>await(await fetch('/__capture/clients',{cache:'no-store'})).json()")}
    assert len(result["activeSecondTab"]["clients"]["active"])==2
    snap(other,"004-active-second-tab-distinct-pending")
    close_dialog(oc);other.close();page.bring_to_front()
    body=page.get_by_role("textbox",name="筆記內容",exact=True)
    (O/"actual-capture-dialog.html").write_text(capture.evaluate("(el)=>el.outerHTML"))
    result["matchedLayout"]=capture_layout(page,O/"matched-capture","candidate")
    edited=draft["data"]["text"]+"\n\n請把西側門的量測時間補進訪談安排。"
    field.click();field.press("Control+a");page.keyboard.insert_text(edited)
    field.press("Control+z");undo_capture=field.input_value();assert undo_capture==draft["data"]["text"]
    field.press("Control+y");redo_capture=field.input_value();assert redo_capture==edited
    field.press("Control+z");assert field.input_value()==draft["data"]["text"]
    result["wholeCaptureUndoRedo"]={"before":draft["data"]["text"],"edited":edited,"undo":undo_capture,"redo":redo_capture,"finalOriginal":field.input_value()}
    with page.expect_file_chooser() as chosen:capture.get_by_role("button",name="附加檔案",exact=True).click()
    chosen.value.set_files(str(E/"fixtures/workshop-layout.png"))
    assert capture.locator(".capture-files li").count()==2
    result["beforeOfflineCommit"]={"originalDraft":draft,"fullText":field.input_value(),"files":capture.locator(".capture-files li").all_inner_texts(),"addedOriginalPNGBytes":(E/"fixtures/workshop-layout.png").stat().st_size}
    capture.get_by_role("button",name="儲存",exact=True).click()
    capture.wait_for(state="hidden");body.wait_for();page.wait_for_timeout(900)
    capture_url=page.url
    assert draft["data"]["text"] in body.inner_text()
    image=body.locator('img[src*="/attachments/"]').first
    image.wait_for();page.wait_for_function("()=>[...document.querySelectorAll('img[src*=\"/attachments/\"]')].some(e=>e.naturalWidth===1000&&e.naturalHeight===700)")
    page.keyboard.press("Control+s");page.wait_for_timeout(650)
    page.reload(wait_until="domcontentloaded");body.wait_for();page.wait_for_timeout(750)
    assert draft["data"]["text"] in body.inner_text()
    assert body.get_by_role("link",name="下載附件 capture-doorway.txt",exact=True).count()==1
    downloads=O/"downloads";downloads.mkdir()
    with page.expect_download() as download:body.get_by_role("link",name="下載附件 capture-doorway.txt",exact=True).click()
    original_txt=downloads/"capture-doorway.txt";download.value.save_as(str(original_txt))
    assert original_txt.read_bytes()==(E/"fixtures/capture-doorway.txt").read_bytes()
    result["offlineCaptureSaved"]={"url":capture_url,"firstSaveReloadText":body.inner_text(),"originalTXTDownloadBytes":original_txt.stat().st_size,"originalTXTDownloadExact":True,"images":body.locator("img").evaluate_all("(els)=>els.map(e=>({src:e.src,width:e.naturalWidth,height:e.naturalHeight}))"),"status":status(page)}
    snap(page,"011-offline-capture-native-saved")
    result["secondPendingPreserved"]="The active second tab entered the complete original text and original CSV; it remains independently pending in the same native store."
    export(page,"013-offline-saved-and-pending-full")
    context.close();context=None;event("whole-second-chrome-closed-after-offline-capture")
    assert not port_open(24432) and not port_open(24433)
    context,page=create_context(p,offline=True)
    page.goto(capture_url,wait_until="domcontentloaded")
    body=page.get_by_role("textbox",name="筆記內容",exact=True);body.wait_for();page.wait_for_timeout(750)
    assert draft["data"]["text"] in body.inner_text()
    page.wait_for_function("()=>[...document.querySelectorAll('img[src*=\"/attachments/\"]')].some(e=>e.naturalWidth===1000&&e.naturalHeight===700)")
    with page.expect_download() as download:body.get_by_role("link",name="下載附件 capture-doorway.txt",exact=True).click()
    cold_txt=downloads/"cold-capture-doorway.txt";download.value.save_as(str(cold_txt))
    assert cold_txt.read_bytes()==(E/"fixtures/capture-doorway.txt").read_bytes()
    continuation="再次完整重開後的原生續寫：原訪談內容、門寬附件與工作室配置原圖都留在這份記錄。"
    body.locator(".bn-inline-content").first.click();body.press("Control+End");body.press("Enter");page.keyboard.insert_text(continuation)
    page.keyboard.press("Control+s");page.wait_for_timeout(700)
    page.reload(wait_until="domcontentloaded");body.wait_for();page.wait_for_timeout(650)
    assert draft["data"]["text"] in body.inner_text() and continuation in body.inner_text()
    snap(page,"014-second-cold-native-continue-reload")
    page.get_by_role("button",name="快速記錄",exact=True).first.click()
    capture=page.get_by_role("dialog",name="快速記錄",exact=True);capture.wait_for()
    assert capture.get_by_role("textbox",name="快速記錄內容",exact=True).input_value()==draft["data"]["text"]
    assert "material-budget.csv" in capture.inner_text();snap(page,"015-second-cold-full-pending");close_dialog(capture)
    final=export(page,"016-second-cold-complete-full")
    result["secondCold"]={"serverOff":True,"offlineBeforeFirstNavigation":True,"originalTextPresent":True,"originalPNGDimensions":{"width":1000,"height":700},"originalTXTBytesExact":True,"nativeContinue":continuation,"wholeBody":body.inner_text(),"captureDrafts":final["captureDrafts"]}
    result["finalExport"]="016-second-cold-complete-full.zip"
    result["complete"]=True
    context.close();context=None;event("whole-third-chrome-closed")
except Exception:
    result["failure"]=traceback.format_exc()
    if context:
        try:snap(context.pages[0],"failure-final")
        except Exception:pass
    raise
finally:
    if context:
        try:context.close();event("owned-chrome-closed-after-failure")
        except Exception as error:result["chromeCleanupError"]=str(error)
    if server:terminate_server(server)
    if p:p.stop()
    result["dfAfter"]=capacity();result["ownedPortsClosed"]={str(n):not port_open(n) for n in (24432,24433)}
    result["shared19544Alive"]=port_open(19544)
    dump(O/"verification.json",result)
    print(json.dumps({"complete":result["complete"],"output":str(O),"failure":result.get("failure"),"ownedPortsClosed":result["ownedPortsClosed"]},ensure_ascii=False),flush=True)
