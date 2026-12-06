#!/usr/bin/env python3
from pathlib import Path
ROOT=Path("/home/nvidia/ping/productive-ui")
source=(ROOT/"docs/reviews/v08/kanso-refinement-48/04-native-workflows.py").read_text().split("context=None;imported_context=None")[0]
source=source.replace("kanso-refinement-48/workflows-01","kanso-refinement-48/new-sticky-before-complete",1).replace('ART/"dist-candidate"','ART/"dist-before"')
exec(compile(source,"baseline-sticky-resume-helpers","exec"))
context=None
with sync_playwright() as playwright:
    try:
        base=launch_runtime("new-sticky-before",21868)
        context,page=browser(playwright,"new-sticky-before")
        rows=page.request.get(base+"/api/notes?scope=all&limit=1000").json()["notes"]
        board=next(note for note in rows if note["kind"]=="canvas")
        page.goto(base+"/?note="+board["id"]);page.locator(".excalidraw").wait_for();page.wait_for_timeout(600)
        for name,w,h in [("desktop",1440,1000),("320",320,640),("390x480",390,480)]:
            page.set_viewport_size({"width":w,"height":h});page.wait_for_timeout(300)
            fit=page.locator(".canvas-fit-all")
            if fit.is_visible():fit.click()
            else:
                page.locator(".canvas-zoom-menu > summary").click()
                page.locator(".canvas-zoom-menu[open]").get_by_role("button",name="顯示全部內容",exact=True).click()
            page.wait_for_timeout(250);snap(page,"new-long-sticky-"+name)
        before=json.loads((ROOT/"evidence/v08/kanso-refinement-48/new-sticky-before/native-sticky-complete.json").read_text())
        after=json.loads((ROOT/"evidence/v08/kanso-refinement-48/workflows-final-03/native-sticky-complete.json").read_text())
        save("complete-native-before-after",{"input":INPUT["canvasText"],"before":before,"after":after,"inputEqualBoth":before["text"]["originalText"]==after["text"]["originalText"]==INPUT["canvasText"]})
        log({"step":"complete","beforeWidth":before["rectangle"]["width"],"beforeHeight":before["rectangle"]["height"],"beforeFont":before["text"]["fontSize"],"beforeAlignment":before["text"]["textAlign"],"afterWidth":after["rectangle"]["width"],"afterHeight":after["rectangle"]["height"],"afterFont":after["text"]["fontSize"],"afterAlignment":after["text"]["textAlign"],"allTextEqual":before["text"]["originalText"]==after["text"]["originalText"]==INPUT["canvasText"]})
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
