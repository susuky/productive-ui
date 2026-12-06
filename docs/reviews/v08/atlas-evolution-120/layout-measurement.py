async def measured_capture(kind,w,h,mode):
 await page.evaluate('window.scrollTo(0,0)')
 info=await page.evaluate("""() => {
 const root=getComputedStyle(document.documentElement);
 const controls=[...document.querySelectorAll('button,input,textarea,select,a,summary')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(e=>{
 const r=e.getBoundingClientRect(),s=getComputedStyle(e);
 return {tag:e.tagName,text:(e.getAttribute('aria-label')||e.textContent||e.name||'').slice(0,100),value:e.value,fontSize:s.fontSize,lineHeight:s.lineHeight,lineHeightNumeric:/^[0-9.]+px$/.test(s.lineHeight)?parseFloat(s.lineHeight):null,appearance:s.appearance,width:r.width,height:r.height,left:r.left,right:r.right,top:r.top,bottom:r.bottom,clientWidth:e.clientWidth,scrollWidth:e.scrollWidth,clientHeight:e.clientHeight,scrollHeight:e.scrollHeight,overflowX:s.overflowX,overflowY:s.overflowY};
 });
 return {viewport:{width:innerWidth,height:innerHeight},rootFont:root.fontSize,rootZoom:root.zoom,bodyWidth:document.body.scrollWidth,documentWidth:document.documentElement.scrollWidth,controls,scaleAudit:window.__atlas115ScaleReport||null};
 }""")
 name=f'{variant}-{kind}-{w}x{h}-{mode}'
 await page.screenshot(path=str(E/f'{name}.png'))
 (E/f'{name}.json').write_text(json.dumps(info,ensure_ascii=False,indent=2))
 print('MEASURED',name,'root',info['rootFont'],'zoom',info['rootZoom'],'documentWidth',info['documentWidth'])
 return info
async def double_text():
 return await page.evaluate("""() => {
 const nodes=[document.body,...document.body.querySelectorAll('*')].filter(e=>!['SCRIPT','STYLE','LINK','META'].includes(e.tagName));
 const items=nodes.map(e=>{const s=getComputedStyle(e);return {e,style:e.getAttribute('style'),font:parseFloat(s.fontSize),line:s.lineHeight,appearance:s.appearance};});
 for(const v of items){v.e.style.setProperty('font-size',v.font*2+'px','important');if(/^[0-9.]+px$/.test(v.line))v.e.style.setProperty('line-height',parseFloat(v.line)*2+'px','important');}
 window.__atlas115ScaleItems=items;
 const visible=items.filter(v=>v.e.getClientRects().length);
 const report={method:'Every non-root body element computed font doubled; numeric px line heights doubled; root unchanged; native select appearance unchanged.',elements:items.length,visible:visible.length,fontMismatch:visible.filter(v=>Math.abs(parseFloat(getComputedStyle(v.e).fontSize)-v.font*2)>.05).length,numericLineMismatch:visible.filter(v=>/^[0-9.]+px$/.test(v.line)&&Math.abs(parseFloat(getComputedStyle(v.e).lineHeight)-parseFloat(v.line)*2)>.05).length,unknownLineHeights:visible.filter(v=>!/^[0-9.]+px$/.test(v.line)).map(v=>({tag:v.e.tagName,label:v.e.getAttribute('aria-label')||v.e.name||'',before:v.line,after:getComputedStyle(v.e).lineHeight})),nativeSelects:visible.filter(v=>v.e.tagName==='SELECT').map(v=>({label:v.e.getAttribute('aria-label'),beforeAppearance:v.appearance,afterAppearance:getComputedStyle(v.e).appearance,beforeLineHeight:v.line,afterLineHeight:getComputedStyle(v.e).lineHeight}))};
 window.__atlas115ScaleReport=report;return report;
 }""")
async def restore_text():
 await page.evaluate("""() => { for(const v of window.__atlas115ScaleItems||[]){if(v.style===null)v.e.removeAttribute('style');else v.e.setAttribute('style',v.style);}delete window.__atlas115ScaleItems;delete window.__atlas115ScaleReport;}""")
