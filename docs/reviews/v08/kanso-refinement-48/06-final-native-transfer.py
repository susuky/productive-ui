#!/usr/bin/env python3
"""Continue from the saved author workspace; validate the final native default and full transfer."""
from pathlib import Path
ROOT=Path("/home/nvidia/ping/productive-ui")
helper_source=(ROOT/"docs/reviews/v08/kanso-refinement-48/04-native-workflows.py").read_text().split("context=None;imported_context=None")[0]
helper_source=helper_source.replace("kanso-refinement-48/workflows-01","kanso-refinement-48/workflows-final-03",1)
exec(compile(helper_source,"04-workflow-helpers","exec"))
context=imported_context=None
with sync_playwright() as playwright:
    try:
        base=launch_runtime("author",21864)
        context,page=browser(playwright,"author-final")
        rows=page.request.get(base+"/api/notes?scope=all&limit=1000").json()["notes"]
        parent=next(note for note in rows if note["title"]==INPUT["title"])
        child=next(note for note in rows if note["title"]=="現場分工")
        note_id=parent["id"];child_id=child["id"];note_url=base+"/?note="+note_id
        edited=INPUT["body"].replace(INPUT["selected"],INPUT["replacement"],1)
        page.goto(note_url);page.get_by_role("textbox",name="筆記內容",exact=True).wait_for();page.wait_for_timeout(1400)
        page.get_by_role("textbox",name="筆記內容",exact=True).click();page.keyboard.press("Control+Home");page.keyboard.press("ArrowRight")
        page.get_by_role("textbox",name="筆記標題",exact=True).click();page.keyboard.press("Escape")
        for label,w,h,scale in [("desktop",1440,1000,1),("320",320,640,1),("390x480",390,480,1),("desktop-text-200",1440,1000,2),("390x480-text-200",390,480,2)]:
            page.evaluate("window.__puiTextEnlargement?.restore()")
            page.set_viewport_size({"width":w,"height":h});page.wait_for_timeout(300)
            page.locator(".note-workspace").hover();page.mouse.wheel(0,-20000);page.wait_for_timeout(250)
            page.evaluate("document.activeElement?.blur()")
            if scale==2:save("ordinary-final-"+label+"-measurements",page.evaluate(helper,2))
            page.locator(".note-workspace").hover();page.mouse.wheel(0,-20000);page.wait_for_timeout(200)
            snap(page,"ordinary-final-"+label)
        page.evaluate("window.__puiTextEnlargement?.restore()")
        page.set_viewport_size({"width":1440,"height":1000});page.wait_for_timeout(200)
        page.get_by_role("button",name="選擇文件類型",exact=True).click()
        page.locator(".new-note-menu").get_by_role("button",name="白板",exact=True).click()
        page.locator(".excalidraw").wait_for();page.wait_for_timeout(500)
        canvas_id=page.url.split("note=")[1].split("&")[0]
        page.get_by_role("textbox",name="筆記標題",exact=True).fill(INPUT["canvasTitle"]+"｜閱讀便條")
        page.locator('summary[aria-label="新增白板物件"]').click()
        page.locator(".canvas-add-menu[open]").get_by_role("button",name="便條貼",exact=True).click()
        page.keyboard.press("Enter")
        textarea=page.locator("textarea.excalidraw-wysiwyg");textarea.wait_for(timeout=10000)
        textarea.click();page.keyboard.press("Control+a");paste(page,INPUT["canvasText"])
        save("native-typed-input",{"input":INPUT["canvasText"],"actual":textarea.input_value(),"equal":textarea.input_value()==INPUT["canvasText"]})
        page.keyboard.press("Escape");page.wait_for_timeout(700)
        page.get_by_role("button",name="顯示全部內容",exact=True).click();page.wait_for_timeout(300)
        snap(page,"new-long-sticky-desktop")
        page.locator('summary[aria-label="白板檔案與操作"]').click()
        with page.expect_download(timeout=30000) as drawing:page.get_by_role("button",name="白板 .excalidraw",exact=True).click()
        drawing_path=EV/"new-long-sticky.excalidraw";drawing.value.save_as(drawing_path)
        scene=json.loads(drawing_path.read_text())
        rectangle=next(el for el in scene["elements"] if el.get("customData",{}).get("kansoSticky"))
        native_text=next(el for el in scene["elements"] if el.get("containerId")==rectangle["id"])
        native_result={"input":INPUT["canvasText"],"rectangle":rectangle,"text":native_text,"fullTextEqual":native_text.get("originalText")==INPUT["canvasText"],"leftAligned":native_text["textAlign"]=="left","topAligned":native_text["verticalAlign"]=="top","squareCorners":rectangle.get("roundness") is None,"nativeScene":scene}
        save("native-sticky-complete",native_result)
        assert native_result["fullTextEqual"] and native_result["leftAligned"] and native_result["topAligned"] and native_result["squareCorners"],"Native default or input differs"
        for name,w,h in [("320",320,640),("390x480",390,480)]:
            page.set_viewport_size({"width":w,"height":h});page.wait_for_timeout(250)
            page.get_by_role("button",name="顯示全部內容",exact=True).click();page.wait_for_timeout(200)
            snap(page,"new-long-sticky-"+name)
        page.set_viewport_size({"width":1440,"height":1000});page.wait_for_timeout(250)
        current_count=page.request.get(base+"/api/notes?scope=all&limit=1000").json()["total"]
        import_workspace(page,base,ARCHIVE,current_count+len(ORIGINAL["notes"]))
        original_note=next(note for note in ORIGINAL["notes"] if note["id"]=="cdd9b60b-4421-45c3-a92a-ebd7500aded9")
        page.goto(base+"/?note="+original_note["id"])
        page.get_by_role("textbox",name="筆記內容",exact=True).wait_for();page.wait_for_timeout(1200)
        for name,w,h,scale in [("320",320,640,1),("390x480",390,480,1),("desktop-text-200",1440,1000,2)]:
            page.evaluate("window.__puiTextEnlargement?.restore()")
            page.set_viewport_size({"width":w,"height":h});page.wait_for_timeout(300)
            page.locator(".note-workspace").hover();page.mouse.wheel(0,-30000);page.wait_for_timeout(200)
            if scale==2:save("full-title-"+name+"-measurements",page.evaluate(helper,2))
            expand=page.get_by_role("button",name="展開完整標題",exact=True)
            expanded=expand.count()>0 and expand.is_visible()
            if expanded:expand.click();page.wait_for_timeout(250)
            field=page.get_by_role("textbox",name="筆記標題",exact=True)
            save("full-title-"+name,{"input":original_note["title"],"actual":field.input_value(),"equal":field.input_value()==original_note["title"],"expanded":expanded,"geometry":field.evaluate("el=>({width:el.clientWidth,scrollWidth:el.scrollWidth,height:el.clientHeight,scrollHeight:el.scrollHeight})")})
            snap(page,"full-title-view-"+name)
        page.evaluate("window.__puiTextEnlargement?.restore()")
        page.set_viewport_size({"width":1440,"height":1000});page.wait_for_timeout(250)
        for name,w,h in [("desktop",1440,1000),("320",320,640),("390x480",390,480)]:
            page.set_viewport_size({"width":w,"height":h});page.wait_for_timeout(250)
            paragraph=page.get_by_text("照片依地點、拍攝時間與主題排序，例如",exact=False).last
            if paragraph.count():paragraph.scroll_into_view_if_needed()
            snap(page,"original-filename-"+name)
        source_archive,source=export_workspace(page,"source-before-transfer")
        source_notes={note["id"]:note for note in source["notes"]}
        original_diffs=[{"id":note["id"],"differences":differences(note,source_notes.get(note["id"]))} for note in ORIGINAL["notes"]]
        original_collections={}
        for key in ["workspaces","notebooks","links","attachments","versions"]:
            original_items=ORIGINAL.get(key,[]);after_items=source.get(key,[])
            original_collections[key]=[{"before":item,"after":next((current for current in after_items if current.get("id")==item.get("id")),None),"equal":item in after_items} for item in original_items]
        save("original-complete-comparison",{"original":ORIGINAL,"source":source,"notes":original_diffs,"collections":original_collections,"originalNotesUnchanged":all(not item["differences"] for item in original_diffs)})
        fresh=launch_runtime("fresh-final",21866)
        imported_context,imported=browser(playwright,"fresh-final")
        imported.goto(fresh);imported.get_by_role("button",name="寫下第一篇筆記",exact=True).wait_for();snap(imported,"fresh-empty")
        import_workspace(imported,fresh,source_archive,len(source["notes"]))
        imported_context.close();imported_context,imported=browser(playwright,"fresh-final")
        imported.goto(fresh+"/?note="+note_id);imported.get_by_role("textbox",name="筆記內容",exact=True).wait_for();imported.wait_for_timeout(500)
        snap(imported,"fresh-reopen-author-note")
        save("fresh-author-note",{"title":imported.get_by_role("textbox",name="筆記標題",exact=True).input_value(),"expectedEditedBody":edited,"actual":text(imported),"editedBodyPreservedAsPrefix":text(imported).startswith(edited),"originalNoteId":note_id,"url":imported.url})
        imported.goto(fresh+"/?note="+canvas_id);imported.locator(".excalidraw").wait_for();imported.wait_for_timeout(600);snap(imported,"fresh-native-canvas")
        imported_archive,after=export_workspace(imported,"fresh-after-browser-reopen")
        full_differences=differences(source,after)
        all_note_diffs=[{"id":note["id"],"differences":differences(note,next((item for item in after["notes"] if item["id"]==note["id"]),None))} for note in source["notes"]]
        with zipfile.ZipFile(source_archive) as a,zipfile.ZipFile(imported_archive) as b,zipfile.ZipFile(ARCHIVE) as original_zip:
            attachment_bytes=[]
            for attachment in source["attachments"]:
                entry="attachments/"+attachment["path"]
                attachment_bytes.append({"id":attachment["id"],"entry":entry,"byteLength":len(a.read(entry)),"equal":a.read(entry)==b.read(entry),"originalInputEqual":entry not in original_zip.namelist() or original_zip.read(entry)==a.read(entry)})
        copy_result=json.loads((ROOT/"evidence/v08/kanso-refinement-48/workflows-01/06-external-copy.json").read_text())
        result={"source":source,"after":after,"differences":full_differences,"allNotes":all_note_diffs,"allNotesEqual":all(not item["differences"] for item in all_note_diffs),"allLinksEqual":source["links"]==after["links"],"attachments":attachment_bytes,"original24Unchanged":all(not item["differences"] for item in original_diffs),"originalCollectionsUnchanged":all(item["equal"] for group in original_collections.values() for item in group),"noteCount":len(after["notes"]),"childId":child_id,"parentId":note_id,"canvasId":canvas_id,"externalCopyEqual":copy_result["equal"],"nativeStickyTextEqual":native_result["fullTextEqual"]}
        save("complete-transfer-result",result)
        log({"step":"complete","notes":result["noteCount"],"allNotesEqual":result["allNotesEqual"],"original24Unchanged":result["original24Unchanged"],"originalCollectionsUnchanged":result["originalCollectionsUnchanged"],"linksEqual":result["allLinksEqual"],"attachmentBytesEqual":all(x["equal"] for x in attachment_bytes),"externalCopyEqual":copy_result["equal"],"workspaceDifferencePaths":[item["path"] for item in full_differences]})
    except Exception:
        log({"step":"failure","error":traceback.format_exc()})
        if context:
            try:snap(page,"first-unsuccessful-step")
            except Exception:pass
        raise
    finally:
        if context:context.close()
        if imported_context:imported_context.close()
        for process,output in owned:
            if process.poll() is None:
                process.terminate()
                try:process.wait(timeout=10)
                except subprocess.TimeoutExpired:process.kill();process.wait(timeout=5)
            output.close()
