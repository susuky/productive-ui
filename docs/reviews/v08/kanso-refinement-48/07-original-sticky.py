#!/usr/bin/env python3
"""Render the original native sticky default with the same complete new long text."""
from pathlib import Path
ROOT=Path("/home/nvidia/ping/productive-ui")
source=(ROOT/"docs/reviews/v08/kanso-refinement-48/04-native-workflows.py").read_text().split("context=None;imported_context=None")[0]
source=source.replace("kanso-refinement-48/workflows-01","kanso-refinement-48/new-sticky-before",1).replace('ART/"dist-candidate"','ART/"dist-before"')
exec(compile(source,"baseline-sticky-helpers","exec"))
context=None
with sync_playwright() as playwright:
    try:
        base=launch_runtime("new-sticky-before",21868)
        context,page=browser(playwright,"new-sticky-before")
        page.goto(base);page.get_by_role("button",name="寫下第一篇筆記",exact=True).wait_for()
        page.get_by_role("button",name="選擇文件類型",exact=True).click()
        page.locator(".new-note-menu").get_by_role("button",name="白板",exact=True).click()
        page.locator(".excalidraw").wait_for();page.wait_for_timeout(500)
        page.get_by_role("textbox",name="筆記標題",exact=True).fill(INPUT["canvasTitle"]+"｜閱讀便條")
        page.locator('summary[aria-label="新增白板物件"]').click()
        page.locator(".canvas-add-menu[open]").get_by_role("button",name="便條貼",exact=True).click()
        page.keyboard.press("Enter")
        editor=page.locator("textarea.excalidraw-wysiwyg");editor.wait_for(timeout=10000)
        editor.click();page.keyboard.press("Control+a");paste(page,INPUT["canvasText"])
        save("native-input",{"input":INPUT["canvasText"],"actual":editor.input_value(),"equal":editor.input_value()==INPUT["canvasText"]})
        page.keyboard.press("Escape");page.wait_for_timeout(600)
        page.get_by_role("button",name="顯示全部內容",exact=True).click();page.wait_for_timeout(250)
        snap(page,"new-long-sticky-desktop")
        page.locator('summary[aria-label="白板檔案與操作"]').click()
        with page.expect_download(timeout=30000) as drawing:page.get_by_role("button",name="白板 .excalidraw",exact=True).click()
        drawing_path=EV/"new-long-sticky.excalidraw";drawing.value.save_as(drawing_path)
        scene=json.loads(drawing_path.read_text());rectangle=next(el for el in scene["elements"] if el.get("customData",{}).get("kansoSticky"))
        native_text=next(el for el in scene["elements"] if el.get("containerId")==rectangle["id"])
        save("native-sticky-complete",{"input":INPUT["canvasText"],"rectangle":rectangle,"text":native_text,"fullTextEqual":native_text.get("originalText")==INPUT["canvasText"],"nativeScene":scene})
        for name,w,h in [("320",320,640),("390x480",390,480)]:
            page.set_viewport_size({"width":w,"height":h});page.wait_for_timeout(250)
            page.get_by_role("button",name="顯示全部內容",exact=True).click();page.wait_for_timeout(200)
            snap(page,"new-long-sticky-"+name)
        log({"step":"complete","textEqual":native_text.get("originalText")==INPUT["canvasText"],"rectangleWidth":rectangle["width"],"rectangleHeight":rectangle["height"],"textAlign":native_text["textAlign"],"fontSize":native_text["fontSize"]})
    except Exception:
        log({"step":"failure","error":traceback.format_exc()})
        if context:
            try:snap(page,"first-unsuccessful-step")
            except Exception:pass
        raise
    finally:
        if context:context.close()
        for process,output in owned:
            if process.poll() is None:
                process.terminate()
                try:process.wait(timeout=10)
                except subprocess.TimeoutExpired:process.kill();process.wait(timeout=5)
            output.close()
