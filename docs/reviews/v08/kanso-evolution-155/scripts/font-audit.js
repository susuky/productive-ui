() => {
 const rendered=e=>e instanceof HTMLElement&&e.checkVisibility({checkVisibilityCSS:true,checkOpacity:true})&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0;
 const resolved=(window.__font155Rows||[]).map(r=>({...r,e:r.e.isConnected?r.e:document.querySelector(r.selector)})).filter(r=>r.e);
 const rows=resolved.filter(r=>rendered(r.e)).map(({e,...r})=>{const s=getComputedStyle(e),f=parseFloat(s.fontSize),l=parseFloat(s.lineHeight);return {...r,actualFont:f,actualLineHeight:s.lineHeight,finiteActualLineHeight:Number.isFinite(l)?l:null,nativeControlHeight:e instanceof HTMLSelectElement?e.getBoundingClientRect().height:undefined,fontMatches:Math.abs(f-r.requestedFont)<.05,lineHeightMatches:Number.isFinite(parseFloat(r.originalLineHeight))?Math.abs(l-r.requestedLineHeight)<.05:null};});
 const seen=new Set(resolved.map(r=>r.e));
 const uncovered=[...document.querySelectorAll("body,body *")].filter(e=>rendered(e)&&!seen.has(e)).map(e=>({tag:e.tagName,class:e.className,text:e.textContent?.slice(0,100),font:getComputedStyle(e).fontSize}));
 return {rootFont:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom,rows,mismatches:rows.filter(r=>!r.fontMatches||r.lineHeightMatches===false),uncovered};
}