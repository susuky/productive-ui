() => {
 if(!window.__reviewText) window.__reviewText={original:new Map()};
 const state=window.__reviewText;
 for(const [e,o] of state.original){
  if(!e.isConnected) continue;
  for(const p of ['font-size','line-height']) {
   const k=p==='font-size'?'font':'line';
   if(o[k]) e.style.setProperty(p,o[k],o[k+'Priority']); else e.style.removeProperty(p);
  }
 }
 document.documentElement.style.setProperty('font-size','16px','important');
 document.documentElement.style.setProperty('zoom','1','important');
 const es=[...document.querySelectorAll('body,body *')];
 const bases=es.map((e,i)=>{
  if(!state.original.has(e)) state.original.set(e,{font:e.style.getPropertyValue('font-size'),fontPriority:e.style.getPropertyPriority('font-size'),line:e.style.getPropertyValue('line-height'),linePriority:e.style.getPropertyPriority('line-height')});
  const s=getComputedStyle(e);
  return {e,index:i,font:parseFloat(s.fontSize),line:s.lineHeight};
 });
 for(const o of bases){
  o.e.style.setProperty('font-size',(o.font*2)+'px','important');
  if(o.line!=='normal'&&Number.isFinite(parseFloat(o.line))) o.e.style.setProperty('line-height',(parseFloat(o.line)*2)+'px','important');
 }
 return bases.map(o=>{const e=o.e,s=getComputedStyle(e),r=e.getBoundingClientRect();return {
  index:o.index,tag:e.tagName,id:e.id,className:typeof e.className==='string'?e.className:'',
  role:e.getAttribute('role'),aria:e.getAttribute('aria-label'),text:e.children.length?null:e.textContent,value:'value' in e?e.value:null,
  originalFont:o.font,actualFont:parseFloat(s.fontSize),originalLine:o.line,actualLine:s.lineHeight,
  rect:{x:r.x,y:r.y,width:r.width,height:r.height},clientWidth:e.clientWidth,scrollWidth:e.scrollWidth,clientHeight:e.clientHeight,scrollHeight:e.scrollHeight,
  display:s.display,visibility:s.visibility,overflowX:s.overflowX,overflowY:s.overflowY
 }});
}