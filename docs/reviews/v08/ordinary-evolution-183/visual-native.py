def fonts_double(page,name):
 report=page.evaluate("""() => {
  const entries=[...document.querySelectorAll('body *')].filter(e=>e.getClientRects().length&&(e.textContent.trim()||/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)||!['none','normal','""'].includes(getComputedStyle(e,'::before').content))).map(e=>{const c=getComputedStyle(e);return {e,style:e.getAttribute('style'),font:parseFloat(c.fontSize),line:parseFloat(c.lineHeight),id:e.id,tag:e.tagName};});
  window.__font183=entries;
  for(const row of entries){row.e.style.setProperty('font-size',row.font*2+'px','important');if(Number.isFinite(row.line))row.e.style.setProperty('line-height',row.line*2+'px','important');}
  return {root:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom,items:entries.map(row=>({id:row.id,tag:row.tag,fontBefore:row.font,fontAfter:parseFloat(getComputedStyle(row.e).fontSize),lineBefore:Number.isFinite(row.line)?row.line:null,lineAfter:parseFloat(getComputedStyle(row.e).lineHeight)||null}))};
 }""")
 report["allFontsDouble"]=all(abs(row["fontAfter"]-row["fontBefore"]*2)<.05 for row in report["items"])
 report["allFiniteLinesDouble"]=all(abs(row["lineAfter"]-row["lineBefore"]*2)<.05 for row in report["items"] if row["lineBefore"] is not None)
 dump("raw/"+name+"-fonts.json",report);log(name+"-fonts",{k:report[k] for k in ["root","zoom","allFontsDouble","allFiniteLinesDouble"]})
 assert report["root"]=="16px" and report["zoom"]=="1" and report["allFontsDouble"] and report["allFiniteLinesDouble"]
def fonts_restore(page):
 page.evaluate("""()=>{for(const row of window.__font183||[]){if(row.style===null)row.e.removeAttribute('style');else row.e.setAttribute('style',row.style);}delete window.__font183;}""")
def geometry(page,name):
 report=page.evaluate("""()=>({viewport:{width:innerWidth,height:innerHeight},scrollWidth:document.documentElement.scrollWidth,root:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom,controls:[...document.querySelectorAll('input,textarea,select,button,summary,a')].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();return {id:e.id,tag:e.tagName,name:e.getAttribute('aria-label')||e.textContent.trim(),x:r.x,y:r.y,width:r.width,height:r.height,focused:e===document.activeElement};})})""")
 dump("raw/"+name+"-geometry.json",report);log(name+"-geometry",{"viewport":report["viewport"],"scrollWidth":report["scrollWidth"]});return report
def top(page,kind):
 field=page.locator("#note-title" if kind=="sw" else "#dialogTitle");field.focus();page.keyboard.press("Control+Home")
 if kind=="bk":
  page.locator("#bookEditForm>.dialog-body").hover(position={"x":3,"y":3});page.mouse.wheel(0,-100000);page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
def capture_grid(page,kind,prefix):
 for width,height in [(1440,1000),(390,844),(320,640)]:
  page.set_viewport_size({"width":width,"height":height});top(page,kind)
  name=prefix+"-"+kind+"-"+str(width);geometry(page,name);shot(page,name)
  fonts_double(page,name+"-2x");top(page,kind);geometry(page,name+"-2x");shot(page,name+"-2x");fonts_restore(page)
 page.set_viewport_size({"width":1440,"height":1000});top(page,kind)
def focus_info(page):
 return page.evaluate("""()=>{const e=document.activeElement,r=e.getBoundingClientRect(),c=getComputedStyle(e);return {id:e.id,tag:e.tagName,name:e.getAttribute('aria-label')||e.textContent.trim(),x:r.x,y:r.y,width:r.width,height:r.height,inViewport:r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth,outline:c.outline};}""")
