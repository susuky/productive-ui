async () => {
 document.getElementById('k140-text-scale')?.remove();
 await new Promise(r=>setTimeout(r,1000));
 const path=el=>{const parts=[];while(el&&el!==document.documentElement){let i=1,p=el;while(p=p.previousElementSibling)i++;parts.unshift(el.tagName.toLowerCase()+':nth-child('+i+')');el=el.parentElement;}return 'html > '+parts.join(' > ');};
 const rows=[...document.querySelectorAll('body,body *')].filter(el=>el instanceof HTMLElement).map(el=>{
 const s=getComputedStyle(el); return {el,selector:path(el),font:s.fontSize,line:s.lineHeight,baseFont:parseFloat(s.fontSize),baseLine:Number.parseFloat(s.lineHeight)};});
 const style=document.createElement('style');style.id='k140-text-scale';
 style.textContent=rows.map(r=>r.selector+' {font-size:'+r.baseFont*2+'px !important;'+(Number.isFinite(r.baseLine)?'line-height:'+r.baseLine*2+'px !important;':'')+'}').join('\n');
 document.head.appendChild(style);
 await new Promise(r=>setTimeout(r,1000));
 const measured=rows.filter(({el})=>el.isConnected && el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true,contentVisibilityAuto:true}) && el.getClientRects().length && (el.matches('button,input,textarea,select,summary,[contenteditable="true"],[role="option"]')||[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))).map(r=>{
 const s=getComputedStyle(r.el);
 return {tag:r.el.tagName,selector:r.selector,aria:r.el.getAttribute('aria-label'),text:(r.el.innerText||'').slice(0,120),
 originalFont:r.font,requestedFont:r.baseFont*2,actualFont:s.fontSize,fontRatio:parseFloat(s.fontSize)/r.baseFont,
 originalLineHeight:r.line,requestedLineHeight:Number.isFinite(r.baseLine)?r.baseLine*2:'not numeric; normal/auto preserved',actualLineHeight:s.lineHeight,lineRatio:Number.isFinite(r.baseLine)?parseFloat(s.lineHeight)/r.baseLine:null,
 rect:r.el.getBoundingClientRect().toJSON(),scrollWidth:r.el.scrollWidth,clientWidth:r.el.clientWidth};});
 return {method:'Per-element original finite font and line-height x2, stylesheet structural selectors; remove previous override and settle1000ms before baseline; settle1000ms before actual measurements. Root and zoom unchanged. Repeated after mounts. Measure rendered elements using checkVisibility; retain original closed-details diagnostics separately.',rootFont:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom,viewport:{width:innerWidth,height:innerHeight},documentWidth:document.documentElement.scrollWidth,measured,detachedRows:rows.filter(r=>!r.el.isConnected).length};
}