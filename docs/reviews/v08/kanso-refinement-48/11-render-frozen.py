#!/usr/bin/env python3
"""Render both actual-source snapshots and both visual directions on the identical native archive."""
from pathlib import Path
import json, os, subprocess, time, urllib.request, zipfile, traceback
from playwright.sync_api import sync_playwright
ROOT=Path("/home/nvidia/ping/productive-ui")
ART=ROOT/".artifacts/kanso-refinement-48"
DOCS=ROOT/"docs/reviews/v08/kanso-refinement-48"
EV=ROOT/"evidence/v08/kanso-refinement-48/render-final"
EV.mkdir(parents=True,exist_ok=False)
ARCHIVE=ROOT/"evidence/v08/kanso-refinement-42/native/candidate-before-import.zip"
CHROME="/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
with zipfile.ZipFile(ARCHIVE) as z: native=json.loads(z.read("workspace.json"))
(EV/"complete-input-workspace.json").write_text(json.dumps(native,ensure_ascii=False,indent=2))
long_note=next(note for note in native["notes"] if note["id"]=="cdd9b60b-4421-45c3-a92a-ebd7500aded9")
canvas_note=next(note for note in native["notes"] if note["id"]=="17a39832-a059-4ffc-b875-30a62081bd43")
helper=(ROOT/"skills/productive-ui/scripts/text-enlargement.mjs").read_text()
helper=helper[helper.index("export async function enlargeText"):helper.index("export async function observeEnlargedText")].replace("export async function enlargeText","async function",1)
def save(name,data):
    (EV/(name+".json")).write_text(json.dumps(data,ensure_ascii=False,indent=2))
def log(data):
    with (EV/"events.jsonl").open("a") as f:f.write(json.dumps(data,ensure_ascii=False)+"\n")
    print(json.dumps(data,ensure_ascii=False),flush=True)
def runtime(name,port,dist):
    environment=os.environ.copy()
    environment.update(KANSO_REVIEW_SOURCE=str(ART/"source-before"),KANSO_V08_DIST=str(ART/dist),KANSO_V08_DATA=str(ART/("data-render-final-"+name)),KANSO_V08_PORT=str(port),KANSO_V08_PREVIEW=str(port+1))
    output=(EV/(name+"-runtime.log")).open("w")
    process=subprocess.Popen(["node",str(ROOT/"docs/reviews/v08/kanso-refinement-42/empty-fixture.mjs")],cwd=ROOT,env=environment,stdout=output,stderr=subprocess.STDOUT)
    base="http://127.0.0.1:"+str(port)
    for _ in range(150):
        if process.poll() is not None: raise RuntimeError(name+" runtime exited")
        try:
            with urllib.request.urlopen(base,timeout=1) as response:
                if response.status==200:return process,output,base
        except Exception:time.sleep(.2)
    raise RuntimeError(name+" runtime did not become ready")
def import_archive(page,base):
    page.get_by_role("button",name="設定",exact=True).click()
    with page.expect_file_chooser() as chooser:page.get_by_role("button",name="匯入檔案",exact=True).click()
    chooser.value.set_files(str(ARCHIVE))
    count=0
    for _ in range(100):
        result=page.request.get(base+"/api/notes?scope=all&limit=1000").json()
        count=result.get("total",len(result.get("notes",[])))
        if count>=len(native["notes"]):break
        page.wait_for_timeout(200)
    if count!=len(native["notes"]): raise RuntimeError("Imported note count "+str(count))
    page.keyboard.press("Escape")
    page.goto(base)
    page.wait_for_timeout(600)
    page.get_by_role("button",name="kanso 探索工作區",exact=True).click()
    page.locator(".desk-record-open").first.wait_for()
    log({"step":"native-import","origin":base,"notes":count})
def capture(page,name):
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(200)
    page.screenshot(path=str(EV/(name+".png")),full_page=False)
    data=page.evaluate("""()=>({
      url:location.href, viewport:{width:innerWidth,height:innerHeight},
      text:document.body.innerText,
      editorText:document.querySelector('[role="textbox"][aria-label="筆記內容"]')?.innerText ?? null,
      title:document.querySelector('[aria-label="筆記標題"]')?.value ?? null,
      documentWidth:document.documentElement.scrollWidth,
      controls:[...document.querySelectorAll('button,input,select,summary,[role="textbox"]')].filter(el=>el.getClientRects().length && getComputedStyle(el).visibility!=='hidden').map(el=>{
        const rect=el.getBoundingClientRect(),s=getComputedStyle(el);
        return {tag:el.tagName,label:el.getAttribute('aria-label'),current:el.getAttribute('aria-current'),text:el.innerText,value:el.value,
          rect:{x:rect.x,y:rect.y,width:rect.width,height:rect.height},scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,fontSize:s.fontSize,lineHeight:s.lineHeight,whiteSpace:s.whiteSpace};
      })
    })""")
    save(name,data)
def matrix(page,name,alternate=False):
    style=page.add_style_tag(content=(DOCS/"direction-b.css").read_text()) if alternate else None
    for label,width,height,enlarge in [("desktop",1440,1000,False),("320",320,640,False),("390x480",390,480,False),("desktop-text-200",1440,1000,True)]:
        page.evaluate("window.__puiTextEnlargement?.restore()")
        page.set_viewport_size({"width":width,"height":height})
        page.wait_for_timeout(350)
        page.evaluate("document.querySelector('.note-workspace')?.scrollTo(0,0); document.querySelector('.knowledge-desk')?.scrollTo(0,0)")
        if enlarge:
            result=page.evaluate(helper,2)
            save(name+"-"+label+"-measurements",result)
        capture(page,name+"-"+label)
    page.evaluate("window.__puiTextEnlargement?.restore()")
    if style:style.evaluate("el=>el.remove()")
    page.set_viewport_size({"width":1440,"height":1000})
    page.wait_for_timeout(250)
with sync_playwright() as playwright:
    for name,port,dist in [("final",21870,"dist-final")]:
        process=output=context=None
        try:
            process,output,base=runtime(name,port,dist)
            context=playwright.chromium.launch_persistent_context(str(ART/("profile-render-final-"+name)),executable_path=CHROME,headless=True,args=["--no-sandbox"],viewport={"width":1440,"height":1000},accept_downloads=True)
            page=context.new_page()
            page.on("pageerror",lambda error:log({"pageError":str(error)}))
            page.goto(base)
            page.locator(".desk-empty").wait_for()
            matrix(page,name+"-empty")
            if name=="candidate":matrix(page,"direction-b-empty",True)
            import_archive(page,base)
            matrix(page,name+"-index")
            if name=="candidate":matrix(page,"direction-b-index",True)
            page.goto(base+"/?note="+long_note["id"])
            page.get_by_role("textbox",name="筆記內容",exact=True).wait_for()
            page.wait_for_timeout(500)
            matrix(page,name+"-long-note")
            if name=="candidate":matrix(page,"direction-b-long-note",True)
            page.goto(base+"/?note="+canvas_note["id"])
            page.locator(".excalidraw").wait_for(timeout=30000)
            page.wait_for_timeout(700)
            matrix(page,name+"-native-canvas")
            log({"step":"completed","name":name})
        except Exception:
            error=traceback.format_exc()
            log({"step":"failed","name":name,"error":error})
            if context:
                try:capture(page,name+"-first-failure")
                except Exception:pass
            raise
        finally:
            if context:context.close()
            if process:
                process.terminate()
                try:process.wait(timeout=10)
                except subprocess.TimeoutExpired:process.kill();process.wait(timeout=5)
            if output:output.close()
log({"step":"all-rendering-completed"})
