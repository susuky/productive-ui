
globalThis.measure=async(product,state)=>{
for(const vp of pre.viewports){
await page.setViewportSize(vp);
await page.evaluate(()=>{document.adoptedStyleSheets=document.adoptedStyleSheets.filter(s=>s!==window.__ocSheet);document.querySelectorAll('[data-oc109]').forEach(e=>e.removeAttribute('data-oc109'));});
await page.waitForTimeout(700);
const baseline=await page.evaluate(()=>Array.from(document.querySelectorAll('*')).filter(e=>e!==document.documentElement).map((e,i)=>{const c=getComputedStyle(e);return {i,tag:e.tagName,id:e.id,font:c.fontSize,line:c.lineHeight,appearance:c.appearance,visible:!!e.getClientRects().length};}));
for(const mode of ['normal','true2x']){
if(mode==='true2x'){
await page.evaluate(base=>{const es=Array.from(document.querySelectorAll('*')).filter(e=>e!==document.documentElement);const rules=['html{font-size:16px!important;zoom:1!important}'];base.forEach(b=>{const e=es[b.i];e.setAttribute('data-oc109',b.i);const f=parseFloat(b.font),l=parseFloat(b.line);rules.push('html:not(#oc109-a):not(#oc109-b) [data-oc109="'+b.i+'"]{'+(Number.isFinite(f)?'font-size:'+f*2+'px!important;':'')+(Number.isFinite(l)?'line-height:'+l*2+'px!important;':'')+'}');});window.__ocSheet=new CSSStyleSheet();window.__ocSheet.replaceSync(rules.join('\n'));document.adoptedStyleSheets=[...document.adoptedStyleSheets,window.__ocSheet];},baseline);
await page.waitForTimeout(800);}
const observed=await page.evaluate(base=>{const es=Array.from(document.querySelectorAll('*')).filter(e=>e!==document.documentElement);return {rootFont:getComputedStyle(document.documentElement).fontSize,rootZoom:getComputedStyle(document.documentElement).zoom,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,elementCount:es.length,svgCount:es.filter(e=>e instanceof SVGElement).length,elements:base.map(b=>{const e=es[b.i],c=getComputedStyle(e),r=e.getBoundingClientRect();return {...b,actualFont:c.fontSize,actualLine:c.lineHeight,actualAppearance:c.appearance,x:r.x,y:r.y,w:r.width,h:r.height,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth};}),visibleActions:es.filter(e=>e.matches('button,input,textarea,select,summary,a')&&!!e.getClientRects().length).map(e=>{let r=e.getBoundingClientRect();return {tag:e.tagName,id:e.id,name:(e.getAttribute('aria-label')||e.textContent||e.getAttribute('placeholder')||'').slice(0,90),rect:{x:r.x,y:r.y,w:r.width,h:r.height}};})};},baseline);
const file=product+'-'+state+'-'+vp.width+'x'+vp.height+'-'+mode;
fs.writeFileSync(E+'/'+file+'.json',JSON.stringify({mode,viewport:vp,method:'All non-root Elements including SVG; original computed font/line captured first; constructed adopted stylesheet; root16px zoom1; native appearance unchanged.',...observed},null,2));
await page.screenshot({path:E+'/'+file+'.jpg',type:'jpeg',quality:75});
const numeric=observed.elements.filter(e=>Number.isFinite(parseFloat(e.line))),unknown=observed.elements.filter(e=>!Number.isFinite(parseFloat(e.line)));
metrics109.push({product,state,viewport:vp,mode,elements:baseline.length,svg:observed.svgCount,fontMismatch:mode==='true2x'?observed.elements.filter(e=>Math.abs(parseFloat(e.actualFont)-parseFloat(e.font)*2)>.1).length:0,lineMismatch:mode==='true2x'?numeric.filter(e=>Math.abs(parseFloat(e.actualLine)-parseFloat(e.line)*2)>.15).length:0,unknownLineCount:unknown.length,unknownVisible:unknown.filter(e=>e.visible).map(e=>({tag:e.tag,id:e.id,line:e.line,actualLine:e.actualLine})),appearanceChanged:observed.elements.filter(e=>e.appearance!==e.actualAppearance).length,horizontalOverflow:Math.max(observed.documentWidth,observed.bodyWidth)-vp.width,file});
}
await page.evaluate(()=>{document.adoptedStyleSheets=document.adoptedStyleSheets.filter(s=>s!==window.__ocSheet);document.querySelectorAll('[data-oc109]').forEach(e=>e.removeAttribute('data-oc109'));});
}
fs.writeFileSync(E+'/viewport-summary.json',JSON.stringify(metrics109,null,2));
return metrics109.filter(x=>x.product===product&&x.state===state);
};