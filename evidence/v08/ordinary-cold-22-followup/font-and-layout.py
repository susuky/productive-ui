import math
FONT_RESTORE = """() => {
 for (const r of (window.__coldFontStyles||[])) {
  for(const [name,value,priority] of r.props) {
   if(value) r.el.style.setProperty(name,value,priority); else r.el.style.removeProperty(name);
  }
 }
 window.__coldFontStyles=[];
}"""
FONT_DOUBLE = """() => {
 const es=[...document.querySelectorAll('*')].filter(e=>e instanceof HTMLElement);
 const rows=es.map((e,i)=>{const c=getComputedStyle(e);return {el:e,index:i,tag:e.tagName,id:e.id,role:e.getAttribute('role'),text:e.matches('script,style,template')?'':(e.innerText||'').slice(0,90),fontSize:c.fontSize,lineHeight:c.lineHeight,visible:!!e.getClientRects().length,props:['font-size','line-height'].map(n=>[n,e.style.getPropertyValue(n),e.style.getPropertyPriority(n)])};});
 window.__coldFontStyles=rows.map(r=>({el:r.el,props:r.props}));
 for(const r of rows){r.el.style.setProperty('font-size',parseFloat(r.fontSize)*2+'px','important');if(/^[-+0-9.]+px$/.test(r.lineHeight))r.el.style.setProperty('line-height',parseFloat(r.lineHeight)*2+'px','important');}
 return rows.map(r=>{const c=getComputedStyle(r.el);return {index:r.index,tag:r.tag,id:r.id,role:r.role,text:r.text,visible:r.visible,beforeFont:r.fontSize,beforeLine:r.lineHeight,afterFont:c.fontSize,afterLine:c.lineHeight,fontExact:Math.abs(parseFloat(c.fontSize)-2*parseFloat(r.fontSize))<.002,lineExact:/^[-+0-9.]+px$/.test(r.lineHeight)?Math.abs(parseFloat(c.lineHeight)-2*parseFloat(r.lineHeight))<.002:c.lineHeight===r.lineHeight};});
}"""
async def restore_fonts(page):
 await page.evaluate(FONT_RESTORE)
async def double_fonts(page,name):
 await restore_fonts(page)
 samples=await page.evaluate(FONT_DOUBLE)
 (EV/(name+'-font-samples.json')).write_text(json.dumps(samples,ensure_ascii=False,indent=2))
 failures=[s for s in samples if not s['fontExact'] or not s['lineExact']]
 emit('font-measurement',{'name':name,'allHTMLElements':len(samples),'rootIncluded':bool(samples and samples[0]['tag']=='HTML'),'nonnumericLineHeights':sum(not s['beforeLine'].endswith('px') for s in samples),'exactFailures':failures})
 return samples
async def geometry(page,name):
 result=await page.evaluate("""() => {
 const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
 return {url:location.href,viewport:{w:innerWidth,h:innerHeight},document:{w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight},elements:[...document.querySelectorAll('button,summary,input,textarea,select,h1,h2,h3,p,blockquote,[role=dialog]')].filter(e=>e instanceof HTMLElement&&e.getClientRects().length&&!e.closest('script,style')).map(e=>({tag:e.tagName,id:e.id,text:(e.innerText||e.getAttribute('aria-label')||'').slice(0,160),value:e.value,rect:rect(e),scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,overflowX:getComputedStyle(e).overflowX,overflowY:getComputedStyle(e).overflowY}))};
}""")
 (EV/(name+'-geometry.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
 emit('geometry',{'name':name,'viewport':result['viewport'],'document':result['document']})
 return result
async def capture(page,name):
 await snap(page,name)
 await geometry(page,name)
