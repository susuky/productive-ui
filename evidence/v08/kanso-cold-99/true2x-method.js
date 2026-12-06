() => {
 const nativeSheets=[...document.adoptedStyleSheets];
 const rootSheet=new CSSStyleSheet();rootSheet.replaceSync(':root{font-size:16px!important;zoom:1!important}');
 const path=e=>{let p=[];while(e&&e!==document.documentElement){p.unshift(':nth-child('+(Array.prototype.indexOf.call(e.parentNode.children,e)+1)+')');e=e.parentElement;}return ':root>'+p.join('>');};
 const normalCache=new Map();
 const normalLine=s=>{const key=[s.fontFamily,s.fontSize,s.fontWeight,s.fontStyle].join('|');if(normalCache.has(key))return normalCache.get(key);const probe=document.createElement('div');Object.assign(probe.style,{position:'fixed',visibility:'hidden',pointerEvents:'none',fontFamily:s.fontFamily,fontSize:s.fontSize,fontWeight:s.fontWeight,fontStyle:s.fontStyle,lineHeight:'normal',whiteSpace:'pre',margin:'0',padding:'0',border:'0',width:'max-content'});probe.textContent='Hg國\nHg國';document.body.append(probe);const h=probe.getBoundingClientRect().height/2;probe.remove();normalCache.set(key,h);return h;};
 window.coldScale=async(factor=1)=>{
  document.adoptedStyleSheets=[...nativeSheets,rootSheet];
  await new Promise(r=>setTimeout(r,400));
  let es=[...document.querySelectorAll('*')].filter(e=>e!==document.documentElement);
  let base=es.map(e=>{let s=getComputedStyle(e);return {e,path:path(e),font:parseFloat(s.fontSize),line:s.lineHeight==='normal'?normalLine(s):parseFloat(s.lineHeight),originalLine:s.lineHeight,appearance:s.appearance,tag:e.tagName};});
  const sheet=new CSSStyleSheet();
  sheet.replaceSync(base.map(b=>b.path+'{font-size:'+b.font*factor+'px!important;line-height:'+b.line*factor+'px!important;}').join('\n'));
  document.adoptedStyleSheets=[...nativeSheets,rootSheet,sheet];
  await new Promise(r=>setTimeout(r,400));
  const errors=[];const appearanceErrors=[];
  for(const b of base){let s=getComputedStyle(b.e);if(Math.abs(parseFloat(s.fontSize)-b.font*factor)>0.001||Math.abs(parseFloat(s.lineHeight)-b.line*factor)>0.001)errors.push({tag:b.tag,path:b.path,base:[b.font,b.line],actual:[s.fontSize,s.lineHeight]});if(s.appearance!==b.appearance)appearanceErrors.push(b.path);}
  window.coldBase=base;
  return {factor,nonrootElements:base.length,svgElements:base.filter(b=>b.e instanceof SVGElement).length,resolvedNormal:base.filter(b=>b.originalLine==='normal').length,fontLineErrors:errors,appearanceErrors,root:{font:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom}};
 };
 window.coldNative=()=>document.adoptedStyleSheets=[...nativeSheets,rootSheet];
}