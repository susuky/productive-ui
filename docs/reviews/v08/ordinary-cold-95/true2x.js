(() => {
 if(window.__auditDouble) window.__auditDouble.stop();
 const sheet=new CSSStyleSheet(), originals=new WeakMap(); let observed=0, refreshing=false, stopped=false;
 const otherSheets=()=>document.adoptedStyleSheets.filter(s=>s!==sheet);
 const selector=e=>{let parts=[]; while(e && e!==document.documentElement){let p=e.parentElement;if(!p)break;parts.unshift(':nth-child('+(Array.prototype.indexOf.call(p.children,e)+1)+')');e=p;}return ':root > '+parts.join(' > ');};
 function refresh(){
  if(stopped||refreshing)return;refreshing=true;
  const others=otherSheets();document.adoptedStyleSheets=others;
  const els=[...document.querySelectorAll('*')].filter(e=>e!==document.documentElement);
  for(const e of els)if(!originals.has(e)){const s=getComputedStyle(e);originals.set(e,{font:parseFloat(s.fontSize),line:s.lineHeight,appearance:s.appearance,zoom:s.zoom});observed++;}
  const rules=els.map(e=>{const o=originals.get(e),line=parseFloat(o.line);return selector(e)+'{font-size:'+(o.font*2)+'px!important;line-height:'+(Number.isFinite(line)?(line*2)+'px':'normal')+'!important;}';});
  sheet.replaceSync(rules.join('\n'));document.adoptedStyleSheets=[...others,sheet];refreshing=false;
 }
 const observer=new MutationObserver(()=>refresh()); observer.observe(document.documentElement,{childList:true,subtree:true});
 function check(){
  refresh();const rows=[...document.querySelectorAll('*')].filter(e=>e!==document.documentElement).map(e=>{const o=originals.get(e),s=getComputedStyle(e),l=parseFloat(o.line);return {tag:e.tagName,selector:selector(e),font_before:o.font,font_after:parseFloat(s.fontSize),line_before:o.line,line_after:s.lineHeight,appearance_before:o.appearance,appearance_after:s.appearance,font_ok:Math.abs(parseFloat(s.fontSize)-2*o.font)<0.005,line_ok:!Number.isFinite(l)||Math.abs(parseFloat(s.lineHeight)-2*l)<0.005,appearance_ok:s.appearance===o.appearance};});
  const root=getComputedStyle(document.documentElement);
  return {total:rows.length,new_elements_measured:observed,svg:rows.filter(x=>['svg','path','circle','rect','text','line','polyline','polygon','g','title','defs'].includes(x.tag.toLowerCase())).length,numeric_lineheight:rows.filter(x=>Number.isFinite(parseFloat(x.line_before))).length,font_failures:rows.filter(x=>!x.font_ok),line_failures:rows.filter(x=>!x.line_ok),appearance_failures:rows.filter(x=>!x.appearance_ok),root_font:root.fontSize,root_zoom:root.zoom,body_zoom:getComputedStyle(document.body).zoom,rows};
 }
 window.__auditDouble={refresh,check,stop(){stopped=true;observer.disconnect();document.adoptedStyleSheets=otherSheets();delete window.__auditDouble;}};
 refresh();return {installed:true,total:document.querySelectorAll('*').length-1};
})()