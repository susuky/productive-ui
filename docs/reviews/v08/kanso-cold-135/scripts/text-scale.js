() => {
  if (!window.__k135Scale) window.__k135Scale = new Map();
  const prior=window.__k135Scale;
  for (const [el,original] of prior) {
    if (original.value) el.style.setProperty('font-size',original.value,original.priority);
    else el.style.removeProperty('font-size');
  }
  const rows=[...document.querySelectorAll('body,body *')].filter(el=>el instanceof HTMLElement).map(el=>{
    const original=prior.get(el)||{value:el.style.getPropertyValue('font-size'),priority:el.style.getPropertyPriority('font-size')};
    const base=parseFloat(getComputedStyle(el).fontSize);
    return {el,original,base};
  });
  prior.clear();
  for(const row of rows){prior.set(row.el,row.original);row.el.style.setProperty('font-size',(row.base*2)+'px','important');}
  const measured=rows.filter(({el})=>el.getClientRects().length && (el.matches('button,input,textarea,select,summary,[contenteditable="true"],[role="option"]')||[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))).map(({el,base})=>({
    tag:el.tagName,role:el.getAttribute('role'),aria:el.getAttribute('aria-label'),text:(el.innerText||'').slice(0,120),
    base,actual:parseFloat(getComputedStyle(el).fontSize),ratio:parseFloat(getComputedStyle(el).fontSize)/base,
    rect:el.getBoundingClientRect().toJSON(),scrollWidth:el.scrollWidth,clientWidth:el.clientWidth
  }));
  return {method:'Restore every prior inline override, measure all native computed fonts in one pass, then apply base*2 in a separate pass. Repeat from restored base after mounting new controls.',viewport:{width:innerWidth,height:innerHeight},documentWidth:document.documentElement.scrollWidth,measured};
}