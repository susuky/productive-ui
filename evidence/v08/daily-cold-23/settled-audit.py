import shutil
shutil.copyfile(E/"viewport-and-font-results.json",E/"viewport-and-font-results-initial.json")
font_script=font_script.replace("window.__reviewFontOriginal=original;","window.__reviewFontOriginal=original;window.__reviewFontBaseline=baseline;")
font_validate="""() => {const bs=window.__reviewFontBaseline||[];const connected=bs.filter(b=>b.e.isConnected);const set=new Set(connected.map(b=>b.e));const added=Array.from(document.querySelectorAll('*')).filter(e=>e instanceof HTMLElement&&!set.has(e));return {connected:connected.length,replacedOrAdded:added.length,mismatches:connected.flatMap(b=>{const c=getComputedStyle(b.e),fr=parseFloat(c.fontSize)/b.font,n=Number.isFinite(parseFloat(b.line)),lr=n?parseFloat(c.lineHeight)/parseFloat(b.line):null;return Math.abs(fr-2)>.01||(n&&Math.abs(lr-2)>.01)?[{tag:b.e.tagName,class:b.e.className,fontRatio:fr,lineRatio:lr}]:[]}),rootFont:getComputedStyle(document.documentElement).fontSize}}"""
settled_font_results=[]
for w,h in viewports:
    k2.set_viewport_size({"width":w,"height":h});k2.reload();k2.wait_for_timeout(450)
    k2.get_by_label("筆記標題",exact=True).click();k2.get_by_label("筆記標題",exact=True).press("Control+Home")
    k2.evaluate(font_script);k2.wait_for_timeout(300)
    item={"product":"kanso-note","viewport":[w,h],"settledFontValidation":k2.evaluate(font_validate)}
    shot(k2,f"kanso-note-{w}x{h}-font2-settled")
    field=k2.get_by_role("textbox",name="筆記內容",exact=True);field.click();field.press("Control+End");k2.keyboard.insert_text(" [settled check]");field.press("Control+Z")
    item["bodyPreserved"]=field.inner_text()==kanso_body_saved
    k2.wait_for_timeout(700)
    k2.get_by_role("button",name="已儲存",exact=True).click();k2.wait_for_timeout(200)
    item["titleAfterStatusClickVisible"]=k2.get_by_label("筆記標題",exact=True).is_visible()
    if item["titleAfterStatusClickVisible"]:k2.get_by_label("筆記標題",exact=True).click()
    item["afterTaskFontValidation"]=k2.evaluate(font_validate)
    settled_font_results.append(item);emit(item)
(E/"settled-font-validation.json").write_text(json.dumps(settled_font_results,ensure_ascii=False,indent=2)+"\n")
for w,h in viewports:
    a2.set_viewport_size({"width":w,"height":h});a2.reload();a2.wait_for_timeout(400)
    a2.get_by_role("button",name="當日筆記與訓練設定",exact=True).click();a2.wait_for_timeout(350)
    shot(a2,f"atlas-edit-{w}x{h}-settled")
record({"label":"settled-layout-correction","reason":"Initial Atlas baseline capture included a dialog opening frame at 320×568. Preserve initial screenshot and save settled frames. Kanso initial font measurement preceded final computed styles; added explicit settled validation from original numeric baselines before and after real editing, with no skipped elements."})
