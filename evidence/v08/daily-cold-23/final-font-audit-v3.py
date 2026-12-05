font_rules="""() => {
 let style=document.getElementById('review-font2-rules');if(!style){style=document.createElement('style');style.id='review-font2-rules';document.head.appendChild(style)}style.textContent='*{transition:none!important;animation:none!important}';
 const nodes=Array.from(document.querySelectorAll('*')).filter(e=>e instanceof HTMLElement);
 const selector=e=>{const parts=[];for(let p=e;p;p=p.parentElement){const n=p.parentElement?Array.from(p.parentElement.children).indexOf(p)+1:1;parts.unshift(p.tagName.toLowerCase()+':nth-child('+n+')')}return parts.join('>')};
 const bs=nodes.map(e=>{const c=getComputedStyle(e);return {e,font:parseFloat(c.fontSize),line:c.lineHeight,selector:selector(e)}});
 style.textContent='*{transition:none!important;animation:none!important}'+bs.map(b=>b.selector+'{font-size:'+b.font*2+'px!important;line-height:'+(Number.isFinite(parseFloat(b.line))?parseFloat(b.line)*2+'px':b.line)+'!important}').join(' ');
 window.__reviewFontBaseline=bs;
 return {count:bs.length,rootBefore:bs.find(b=>b.e===document.documentElement).font,numericLineCount:bs.filter(b=>Number.isFinite(parseFloat(b.line))).length};
}"""
final_font_results=[]
for w,h in viewports:
    item={"product":"kanso-note","viewport":[w,h],"method":"individual selector rule per current HTMLElement; original computed pixel baseline; root included; no editor attribute mutation"}
    try:
        k2.set_viewport_size({"width":w,"height":h});k2.reload();k2.wait_for_timeout(500)
        k2.get_by_label("筆記標題",exact=True).click();k2.get_by_label("筆記標題",exact=True).press("Control+Home")
        item["baseline"]=k2.evaluate(font_rules);k2.wait_for_timeout(250)
        item["fontValidation"]=k2.evaluate(font_validate)
        shot(k2,f"kanso-note-{w}x{h}-font2-final")
        field=k2.get_by_role("textbox",name="筆記內容",exact=True);field.click();field.press("Control+End");k2.keyboard.insert_text(" [final check]");field.press("Control+Z")
        item["bodyPreserved"]=field.inner_text()==kanso_body_saved
        k2.wait_for_timeout(700);k2.get_by_role("button",name="已儲存",exact=True).click();k2.get_by_role("button",name="已儲存",exact=True).click();k2.wait_for_timeout(150)
        item["titleReturnedAfterBlur"]=k2.get_by_label("筆記標題",exact=True).is_visible()
        if item["titleReturnedAfterBlur"]:k2.get_by_label("筆記標題",exact=True).click()
        item["rebaseline"]=k2.evaluate(font_rules);k2.wait_for_timeout(200)
        item["afterTaskFontValidation"]=k2.evaluate(font_validate);item["task"]="passed"
    except Exception as exc:item["task"]="failed";item["error"]=str(exc);shot(k2,f"kanso-note-{w}x{h}-final-failure")
    final_font_results.append(item);(E/"final-font-validation.json").write_text(json.dumps(final_font_results,ensure_ascii=False,indent=2)+"\n");emit({"finalFont":item})
for w,h in viewports:
    a2.set_viewport_size({"width":w,"height":h});a2.reload();a2.wait_for_timeout(400)
    a2.get_by_role("button",name="當日筆記與訓練設定",exact=True).click();a2.wait_for_timeout(350)
    shot(a2,f"atlas-edit-{w}x{h}-settled")
record({"label":"font-method-correction","reason":"Direct inline styling caused BlockNote to replace 87 elements, making immediate computed-size checks stale. Final audit uses an exact CSS selector rule for each HTMLElement and original computed font/line-height values, rebaselines all current elements after tasks, and verifies connected/missing nodes and ratios. Initial attempts remain."})
