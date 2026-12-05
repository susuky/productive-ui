font_script="""() => {
  const old = window.__reviewFontOriginal || new Map();
  for (const [e,o] of old) { if(e.isConnected) { for(const p of ['font-size','line-height']) { const v=o[p]; if(v.value)e.style.setProperty(p,v.value,v.priority);else e.style.removeProperty(p); } } }
  const nodes=Array.from(document.querySelectorAll('*')).filter(e=>e instanceof HTMLElement);
  const original=new Map(), baseline=[];
  for(const e of nodes) { const c=getComputedStyle(e); original.set(e,{'font-size':{value:e.style.getPropertyValue('font-size'),priority:e.style.getPropertyPriority('font-size')},'line-height':{value:e.style.getPropertyValue('line-height'),priority:e.style.getPropertyPriority('line-height')}});baseline.push({e,font:parseFloat(c.fontSize),line:c.lineHeight}); }
  for(const b of baseline) { b.e.style.setProperty('font-size',(b.font*2)+'px','important');b.e.style.setProperty('line-height',Number.isFinite(parseFloat(b.line))?(parseFloat(b.line)*2)+'px':b.line,'important'); }
  window.__reviewFontOriginal=original;
  const mismatches=baseline.flatMap(b=>{const c=getComputedStyle(b.e);const fr=parseFloat(c.fontSize)/b.font;const numeric=Number.isFinite(parseFloat(b.line));const lr=numeric?parseFloat(c.lineHeight)/parseFloat(b.line):null;return Math.abs(fr-2)>.01||(numeric&&Math.abs(lr-2)>.01)?[{tag:b.e.tagName,fontRatio:fr,lineRatio:lr}]:[]});
  const root=baseline.find(b=>b.e===document.documentElement);
  return {count:nodes.length,rootBefore:root.font,rootAfter:parseFloat(getComputedStyle(document.documentElement).fontSize),numericLineCount:baseline.filter(b=>Number.isFinite(parseFloat(b.line))).length,mismatches};
}"""
metric_script="""() => {
 const visible=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight};
 const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}};
 const controls=Array.from(document.querySelectorAll('button,input,textarea,select,summary')).filter(visible);
 return {viewport:{width:innerWidth,height:innerHeight},documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth, horizontalOverflow:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)-innerWidth,visibleControlCount:controls.length, horizontallyClippedControls:controls.filter(e=>{const r=e.getBoundingClientRect();return r.left<-.5||r.right>innerWidth+.5}).map(e=>({label:e.getAttribute('aria-label')||e.textContent.slice(0,80),rect:rect(e)})),smallVisibleTargets:controls.filter(e=>{const r=e.getBoundingClientRect();return r.width<24||r.height<24}).map(e=>({label:e.getAttribute('aria-label')||e.textContent.slice(0,80),rect:rect(e)})),active:{tag:document.activeElement.tagName,label:document.activeElement.getAttribute('aria-label'),rect:rect(document.activeElement)}};
}"""
viewports=[(1440,900),(1024,768),(390,844),(320,568),(390,420)]
layout_results=[]
def persist_layout(): (E/"viewport-and-font-results.json").write_text(json.dumps(layout_results,ensure_ascii=False,indent=2)+"\n")
for w,h in viewports:
    item={"product":"atlas","viewport":[w,h]}
    try:
        a2.set_viewport_size({"width":w,"height":h});a2.reload();a2.wait_for_timeout(400)
        a2.get_by_role("button",name="當日筆記與訓練設定",exact=True).click()
        item["baseline"]=a2.evaluate(metric_script);shot(a2,f"atlas-edit-{w}x{h}")
        item["font2"]=a2.evaluate(font_script);a2.wait_for_timeout(150)
        item["enlarged"]=a2.evaluate(metric_script);shot(a2,f"atlas-edit-{w}x{h}-font2")
        field=a2.locator("textarea:visible");field.click();field.press("Control+End");field.press("End");a2.keyboard.insert_text(" [text check]");field.press("Control+Z")
        item["undoPreservedNotes"]=field.input_value()==atlas_notes_final
        field.press("Tab");a2.get_by_role("button",name="儲存",exact=True).click()
        item["saveReached"]=a2.get_by_role("button",name="當日筆記與訓練設定",exact=True).is_visible()
        item["task"]="passed"
    except Exception as exc:item["task"]="failed";item["error"]=str(exc);shot(a2,f"atlas-edit-{w}x{h}-failure")
    layout_results.append(item);persist_layout();emit({"atlas_viewport":item})
