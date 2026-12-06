#!/usr/bin/env python3
"""Exercise first writing, middle selection, native canvas and a complete fresh transfer."""
from pathlib import Path
import json, os, subprocess, time, urllib.request, zipfile, traceback
from playwright.sync_api import sync_playwright
ROOT=Path("/home/nvidia/ping/productive-ui"); ART=ROOT/".artifacts/kanso-refinement-48"
EV=ROOT/"evidence/v08/kanso-refinement-48/workflows-resume-02"; EV.mkdir(parents=True,exist_ok=False)
CHROME="/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
INPUT=json.loads((ROOT/"evidence/v08/kanso-refinement-48/ordinary-author-input.json").read_text())
ARCHIVE=ROOT/"evidence/v08/kanso-refinement-42/native/candidate-before-import.zip"
with zipfile.ZipFile(ARCHIVE) as z: ORIGINAL=json.loads(z.read("workspace.json"))
helper=(ROOT/"skills/productive-ui/scripts/text-enlargement.mjs").read_text()
helper=helper[helper.index("export async function enlargeText"):helper.index("export async function observeEnlargedText")].replace("export async function enlargeText","async function",1)
owned=[]
def save(name,value): (EV/(name+".json")).write_text(json.dumps(value,ensure_ascii=False,indent=2))
def log(value):
    with (EV/"events.jsonl").open("a") as output: output.write(json.dumps(value,ensure_ascii=False)+"\n")
    print(json.dumps(value,ensure_ascii=False),flush=True)
def launch_runtime(name,port):
    env=os.environ.copy(); env.update(KANSO_REVIEW_SOURCE=str(ART/"source-before"),KANSO_V08_DIST=str(ART/"dist-candidate"),KANSO_V08_DATA=str(ART/("data-workflows-01-"+name)),KANSO_V08_PORT=str(port),KANSO_V08_PREVIEW=str(port+1))
    output=(EV/(name+"-runtime.log")).open("w")
    process=subprocess.Popen(["node",str(ROOT/"docs/reviews/v08/kanso-refinement-42/empty-fixture.mjs")],cwd=ROOT,env=env,stdout=output,stderr=subprocess.STDOUT)
    owned.append((process,output)); base="http://127.0.0.1:"+str(port)
    for _ in range(150):
        if process.poll() is not None: raise RuntimeError("Runtime exited: "+name)
        try:
            with urllib.request.urlopen(base,timeout=1) as response:
                if response.status==200:return base
        except Exception:time.sleep(.2)
    raise RuntimeError("Runtime not ready: "+name)
def browser(playwright,name):
    context=playwright.chromium.launch_persistent_context(str(ART/("profile-workflows-01-"+name)),executable_path=CHROME,headless=True,args=["--no-sandbox"],viewport={"width":1440,"height":1000},accept_downloads=True)
    context.grant_permissions(["clipboard-read","clipboard-write"])
    page=context.new_page()
    page.on("pageerror",lambda error:log({"pageError":str(error)}))
    return context,page
def snap(page,name):
    page.evaluate("document.fonts.ready");page.wait_for_timeout(180)
    page.screenshot(path=str(EV/(name+".png")),full_page=False)
    save(name,{"url":page.url,"text":page.locator("body").inner_text(),"viewport":page.viewport_size})
def text(page): return page.get_by_role("textbox",name="筆記內容",exact=True).inner_text()
def paste(page,body):
    page.evaluate("async value=>navigator.clipboard.writeText(value)",body)
    page.keyboard.press("Control+v")
    page.wait_for_timeout(700)
def wait_saved(page):
    page.wait_for_function("()=>document.querySelector('.save-status')?.textContent.includes('已儲存')",timeout=30000)
    page.wait_for_timeout(200)
def export_workspace(page,name):
    page.set_viewport_size({"width":1440,"height":1000});page.wait_for_timeout(200)
    page.get_by_role("button",name="設定",exact=True).click()
    with page.expect_download(timeout=30000) as download: page.get_by_role("button",name="匯出工作空間",exact=True).click()
    path=EV/(name+".zip");download.value.save_as(path)
    with zipfile.ZipFile(path) as archive: content=json.loads(archive.read("workspace.json"))
    save(name+"-workspace",content)
    log({"step":"export","name":name,"notes":len(content["notes"])})
    return path,content
def import_workspace(page,base,path,count):
    page.get_by_role("button",name="設定",exact=True).click()
    with page.expect_file_chooser() as chooser:page.get_by_role("button",name="匯入檔案",exact=True).click()
    chooser.value.set_files(str(path))
    for _ in range(150):
        response=page.request.get(base+"/api/notes?scope=all&limit=1000").json()
        actual=response.get("total",len(response.get("notes",[])))
        if actual>=count:break
        page.wait_for_timeout(200)
    if actual!=count:raise RuntimeError("Imported notes: "+str(actual)+" expected "+str(count))
    page.keyboard.press("Escape");page.wait_for_timeout(300)
    log({"step":"import","notes":actual,"path":str(path)})
def copy_external(page,name,expected):
    editor=page.get_by_role("textbox",name="筆記內容",exact=True)
    editor.click();page.keyboard.press("Control+Home");page.keyboard.press("Control+a")
    selected=page.evaluate("()=>({text:getSelection()?.toString(),anchorOffset:getSelection()?.anchorOffset,focusOffset:getSelection()?.focusOffset})")
    page.keyboard.press("Control+c");page.wait_for_timeout(180)
    clipboard=page.evaluate("async()=>{const values=[];for(const item of await navigator.clipboard.read()){const itemValues={};for(const type of item.types)itemValues[type]=await(await item.getType(type)).text();values.push(itemValues)}return values}")
    target=page.context.new_page()
    target.set_content('<!doctype html><html lang="en"><meta charset="utf-8"><title>External text</title><style>body{font:16px system-ui;margin:24px}textarea{width:94%;height:680px;font:16px/1.7 system-ui;padding:16px}</style><label for="target">External text</label><textarea id="target" aria-label="External text"></textarea></html>')
    target.get_by_role("textbox",name="External text").click();target.keyboard.press("Control+v")
    actual=target.get_by_role("textbox",name="External text").input_value()
    result={"expected":expected,"actual":actual,"equal":actual==expected,"selected":selected,"clipboard":clipboard}
    save(name,result);snap(target,name+"-target");target.close()
    log({"step":"external-copy","name":name,"equal":result["equal"]})
    return result
def reading_matrix(page,name):
    for label,w,h,scale in [("desktop",1440,1000,1),("320",320,640,1),("390x480",390,480,1),("desktop-text-200",1440,1000,2),("390x480-text-200",390,480,2)]:
        page.evaluate("window.__puiTextEnlargement?.restore()")
        page.set_viewport_size({"width":w,"height":h});page.wait_for_timeout(300)
        page.evaluate("document.activeElement?.blur();document.querySelector('.note-workspace')?.scrollTo(0,0)")
        if scale==2:save(name+"-"+label+"-measurements",page.evaluate(helper,2))
        snap(page,name+"-"+label)
    page.evaluate("window.__puiTextEnlargement?.restore()")
    page.set_viewport_size({"width":1440,"height":1000});page.wait_for_timeout(200)
def differences(a,b,path=""):
    if type(a)!=type(b):return [{"path":path,"before":a,"after":b}]
    if isinstance(a,dict):
        out=[]
        for key in sorted(set(a)|set(b)):
            if key not in a or key not in b:out.append({"path":path+"/"+key,"before":a.get(key),"after":b.get(key),"missing":True})
            else:out+=differences(a[key],b[key],path+"/"+key)
        return out
    if isinstance(a,list):
        out=[]
        for index in range(max(len(a),len(b))):
            if index>=len(a) or index>=len(b):out.append({"path":path+"/"+str(index),"before":a[index] if index<len(a) else None,"after":b[index] if index<len(b) else None,"missing":True})
            else:out+=differences(a[index],b[index],path+"/"+str(index))
        return out
    return [] if a==b else [{"path":path,"before":a,"after":b}]
