async () => {
  document.getElementById('k135-text-scale')?.remove();
  await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame);
  const path=el=>{const parts=[];while(el&&el!==document.documentElement){let i=1,p=el;while(p=p.previousElementSibling)i++;parts.unshift(el.tagName.toLowerCase()+':nth-child('+i+')');el=el.parentElement;}return 'html > '+parts.join(' > ');};
  const rows=[...document.querySelectorAll('body,body *')].filter(el=>el instanceof HTMLElement).map(el=>({el,selector:path(el),base:parseFloat(getComputedStyle(el).fontSize)}));
  const style=document.createElement('style');style.id='k135-text-scale';
  style.textContent=rows.map(r=>r.selector+' {font-size:'+r.base*2+'px !important;}').join('\n');
  document.head.appendChild(style);
  await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame);
  const measured=rows.filter(({el})=>el.isConnected && el.getClientRects().length && (el.matches('button,input,textarea,select,summary,[contenteditable="true"],[role="option"]')||[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))).map(({el,selector,base})=>({
    tag:el.tagName,selector,role:el.getAttribute('role'),aria:el.getAttribute('aria-label'),text:(el.innerText||'').slice(0,120),
    base,actual:parseFloat(getComputedStyle(el).fontSize),ratio:parseFloat(getComputedStyle(el).fontSize)/base,
    rect:el.getBoundingClientRect().toJSON(),scrollWidth:el.scrollWidth,clientWidth:el.clientWidth
  }));
  return {method:'Stylesheet-only: remove prior test stylesheet; wait two frames; measure every native computed font; apply exact structural selectors at base*2 without modifying any content element; wait two frames; measure again. Rerun after new controls mount.',viewport:{width:innerWidth,height:innerHeight},documentWidth:document.documentElement.scrollWidth,measured,detachedRows:rows.filter(r=>!r.el.isConnected).length};
}