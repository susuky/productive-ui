#!/usr/bin/env python3
"""Exercise first writing, middle selection, native canvas and a complete fresh transfer."""
from pathlib import Path
import json, os, subprocess, time, urllib.request, zipfile, traceback
from playwright.sync_api import sync_playwright
ROOT=Path("/home/nvidia/ping/productive-ui"); ART=ROOT/".artifacts/kanso-refinement-48"
EV=ROOT/"evidence/v08/kanso-refinement-48/workflows-01"; EV.mkdir(parents=True,exist_ok=False)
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
context=None;imported_context=None
try:
    with sync_playwright() as playwright:
        base=launch_runtime("author",21864)
        context,page=browser(playwright,"author")
        page.goto(base);page.get_by_role("button",name="寫下第一篇筆記",exact=True).wait_for()
        snap(page,"01-first-empty")
        page.get_by_role("button",name="寫下第一篇筆記",exact=True).click()
        page.get_by_role("textbox",name="筆記標題",exact=True).fill(INPUT["title"])
        page.get_by_role("textbox",name="筆記內容",exact=True).click()
        paste(page,INPUT["body"]);wait_saved(page)
        note_url=page.url;note_id=note_url.split("note=")[1].split("&")[0]
        actual=text(page);save("first-note-save",{"input":INPUT,"url":note_url,"actual":actual,"equal":actual==INPUT["body"]})
        snap(page,"02-first-note-saved")
        if actual!=INPUT["body"]:raise RuntimeError("First note text differs")
        context.close();context,page=browser(playwright,"author");page.goto(note_url)
        page.get_by_role("textbox",name="筆記內容",exact=True).wait_for();page.wait_for_timeout(400)
        save("first-note-full-browser-reopen",{"expected":INPUT["body"],"actual":text(page),"equal":text(page)==INPUT["body"]})
        if text(page)!=INPUT["body"]:raise RuntimeError("Restart text differs")
        reading_matrix(page,"03-ordinary-note")
        paragraph=page.locator(".bn-inline-content").filter(has_text=INPUT["selected"]).first
        paragraph.scroll_into_view_if_needed();paragraph.click(position={"x":2,"y":10});page.keyboard.press("Home")
        for _ in INPUT["selected"]:page.keyboard.press("Shift+ArrowRight")
        selection=page.evaluate("()=>({text:getSelection()?.toString(),anchor:getSelection()?.anchorNode?.textContent,anchorOffset:getSelection()?.anchorOffset,focusOffset:getSelection()?.focusOffset})")
        save("middle-selection-before",selection);snap(page,"04-middle-selection-before")
        if selection["text"]!=INPUT["selected"]:raise RuntimeError("Actual keyboard selection differs")
        page.keyboard.insert_text(INPUT["replacement"]);wait_saved(page)
        edited=INPUT["body"].replace(INPUT["selected"],INPUT["replacement"],1)
        actual=text(page);save("middle-edit-complete",{"before":INPUT["body"],"expected":edited,"actual":actual,"equal":actual==edited,"selection":selection})
        snap(page,"05-middle-edited")
        if actual!=edited:raise RuntimeError("Middle edit changed additional text")
        copy_result=copy_external(page,"06-external-copy",edited)
        page.goto(note_url);page.get_by_role("textbox",name="筆記內容",exact=True).wait_for();page.wait_for_timeout(350)
        save("middle-edit-reload",{"expected":edited,"actual":text(page),"equal":text(page)==edited})
        page.locator(".document-menu > summary").click()
        menu=page.locator(".document-menu > .popover-menu")
        save("07-structure-menu",{"text":menu.inner_text(),"childVisible":menu.get_by_role("button",name="新增子頁面",exact=True).is_visible()})
        snap(page,"07-structure-menu")
        menu.get_by_role("button",name="新增子頁面",exact=True).click()
        page.get_by_role("textbox",name="筆記標題",exact=True).fill("現場分工")
        page.get_by_role("textbox",name="筆記內容",exact=True).click();paste(page,"若庭準備座位與熱水，明哲接待新來的讀者。我負責選段，活動後把收據與大家留下的問題放回同一個資料夾。")
        wait_saved(page);child_id=page.url.split("note=")[1].split("&")[0];snap(page,"08-new-child")
        page.get_by_role("button",name="選擇文件類型",exact=True).click()
        page.locator(".new-note-menu").get_by_role("button",name="白板",exact=True).click()
        page.locator(".excalidraw").wait_for();page.wait_for_timeout(600)
        canvas_id=page.url.split("note=")[1].split("&")[0]
        page.locator(".note-tab.selected .tab-more").click()
        page.get_by_role("menuitem",name="重新命名",exact=True).click()
        page.get_by_role("textbox",name="筆記名稱",exact=True).fill(INPUT["canvasTitle"])
        page.get_by_role("textbox",name="筆記名稱",exact=True).press("Enter");page.wait_for_timeout(350)
        page.locator('summary[aria-label="新增白板物件"]').click()
        page.locator(".canvas-add-menu[open]").get_by_role("button",name="便條貼",exact=True).click()
        page.keyboard.press("Enter")
        canvas_editor=page.locator("textarea.excalidraw-textEditor")
        canvas_editor.wait_for(timeout=10000)
        canvas_editor.click();page.keyboard.press("Control+a");paste(page,INPUT["canvasText"])
        save("09-native-textarea-input",{"input":INPUT["canvasText"],"actual":canvas_editor.input_value(),"equal":canvas_editor.input_value()==INPUT["canvasText"]})
        page.keyboard.press("Escape");page.wait_for_timeout(700)
        page.get_by_role("button",name="顯示全部內容",exact=True).click();page.wait_for_timeout(300)
        snap(page,"10-new-long-sticky-desktop")
        page.locator('summary[aria-label="白板檔案與操作"]').click()
        with page.expect_download(timeout=30000) as drawing:page.get_by_role("button",name="白板 .excalidraw",exact=True).click()
        drawing_path=EV/"new-long-sticky.excalidraw";drawing.value.save_as(drawing_path)
        scene=json.loads(drawing_path.read_text())
        rectangle=next(el for el in scene["elements"] if el.get("customData",{}).get("kansoSticky"))
        native_text=next(el for el in scene["elements"] if el.get("containerId")==rectangle["id"])
        save("native-sticky-complete",{"input":INPUT["canvasText"],"rectangle":rectangle,"text":native_text,"fullTextEqual":native_text.get("originalText")==INPUT["canvasText"],"leftAligned":native_text["textAlign"]=="left","topAligned":native_text["verticalAlign"]=="top","nativeScene":scene})
        for name,w,h in [("320",320,640),("390x480",390,480)]:
            page.set_viewport_size({"width":w,"height":h});page.wait_for_timeout(250)
            page.get_by_role("button",name="顯示全部內容",exact=True).click();page.wait_for_timeout(200)
            snap(page,"11-new-long-sticky-"+name)
        page.set_viewport_size({"width":1440,"height":1000});page.wait_for_timeout(250)
        import_workspace(page,base,ARCHIVE,len(ORIGINAL["notes"])+3)
        page.goto(base+"/?note=cdd9b60b-4421-45c3-a92a-ebd7500aded9")
        page.get_by_role("textbox",name="筆記內容",exact=True).wait_for();page.wait_for_timeout(300)
        for name,w,h in [("desktop",1440,1000),("320",320,640),("390x480",390,480)]:
            page.set_viewport_size({"width":w,"height":h});page.wait_for_timeout(250)
            paragraph=page.get_by_text("照片依地點、拍攝時間與主題排序，例如",exact=False).last
            if paragraph.count():paragraph.scroll_into_view_if_needed()
            snap(page,"12-original-filename-"+name)
        source_archive,source=export_workspace(page,"source-before-transfer")
        source_notes={note["id"]:note for note in source["notes"]}
        original_diffs=[{"id":note["id"],"differences":differences(note,source_notes.get(note["id"]))} for note in ORIGINAL["notes"]]
        save("original-24-complete-comparison",{"original":ORIGINAL,"source":source,"notes":original_diffs,"unchanged":all(not item["differences"] for item in original_diffs),"links":differences(ORIGINAL["links"],[link for link in source["links"] if link["id"] in {old["id"] for old in ORIGINAL["links"]}])})
        fresh=launch_runtime("fresh",21866)
        imported_context,imported=browser(playwright,"fresh")
        imported.goto(fresh);imported.get_by_role("button",name="寫下第一篇筆記",exact=True).wait_for();snap(imported,"13-fresh-empty")
        import_workspace(imported,fresh,source_archive,len(source["notes"]))
        imported_context.close();imported_context,imported=browser(playwright,"fresh")
        imported.goto(fresh+"/?note="+note_id);imported.get_by_role("textbox",name="筆記內容",exact=True).wait_for();imported.wait_for_timeout(400)
        snap(imported,"14-fresh-reopen-author-note")
        save("fresh-author-note",{"title":imported.get_by_role("textbox",name="筆記標題",exact=True).input_value(),"expectedEditedBody":edited,"actual":text(imported),"editedBodyPreservedAsPrefix":text(imported).startswith(edited),"originalNoteId":note_id,"url":imported.url})
        imported.goto(fresh+"/?note="+canvas_id);imported.locator(".excalidraw").wait_for();imported.wait_for_timeout(600);snap(imported,"15-fresh-native-canvas")
        imported_archive,after=export_workspace(imported,"fresh-after-browser-reopen")
        full_differences=differences(source,after)
        all_note_diffs=[{"id":note["id"],"differences":differences(note,next((item for item in after["notes"] if item["id"]==note["id"]),None))} for note in source["notes"]]
        with zipfile.ZipFile(source_archive) as a,zipfile.ZipFile(imported_archive) as b,zipfile.ZipFile(ARCHIVE) as original_zip:
            attachment_bytes=[]
            for attachment in source["attachments"]:
                entry="attachments/"+attachment["path"]
                attachment_bytes.append({"id":attachment["id"],"entry":entry,"byteLength":len(a.read(entry)),"equal":a.read(entry)==b.read(entry),"originalInputEqual":entry not in original_zip.namelist() or original_zip.read(entry)==a.read(entry)})
        result={"source":source,"after":after,"differences":full_differences,"allNotes":all_note_diffs,"allNotesEqual":all(not item["differences"] for item in all_note_diffs),"allLinksEqual":source["links"]==after["links"],"attachments":attachment_bytes,"original24Unchanged":all(not item["differences"] for item in original_diffs),"noteCount":len(after["notes"]),"childId":child_id,"parentId":note_id,"canvasId":canvas_id,"externalCopyEqual":copy_result["equal"],"nativeStickyTextEqual":native_text.get("originalText")==INPUT["canvasText"]}
        save("complete-transfer-result",result)
        log({"step":"complete","notes":result["noteCount"],"allNotesEqual":result["allNotesEqual"],"original24Unchanged":result["original24Unchanged"],"linksEqual":result["allLinksEqual"],"attachmentBytesEqual":all(x["equal"] for x in attachment_bytes),"externalCopyEqual":copy_result["equal"],"workspaceDifferencePaths":[item["path"] for item in full_differences]})
except Exception:
    log({"step":"failure","error":traceback.format_exc()})
    try:snap(page,"first-unsuccessful-step")
    except Exception:pass
    raise
finally:
    if context:
        try:context.close()
        except Exception:pass
    if imported_context:
        try:imported_context.close()
        except Exception:pass
    for process,output in owned:
        if process.poll() is None:
            process.terminate()
            try:process.wait(timeout=10)
            except subprocess.TimeoutExpired:process.kill();process.wait(timeout=5)
        output.close()
