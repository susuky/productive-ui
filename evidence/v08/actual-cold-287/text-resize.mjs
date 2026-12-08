// Transient text-only accessibility test. No candidate source is changed.
export async function reset(page) {
  return page.evaluate(()=>{for(const x of window.__cold287Text||[]) {if(x.style===null)x.el.removeAttribute('style');else x.el.setAttribute('style',x.style)} window.__cold287Text=[];});
}
export async function apply(page) {
  return page.evaluate(()=>{
    const elements=[...document.body.querySelectorAll('*')].filter(e=>e.namespaceURI==='http://www.w3.org/1999/xhtml'&&!['SCRIPT','STYLE','NOSCRIPT'].includes(e.tagName)&&([...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())||['INPUT','TEXTAREA','SELECT'].includes(e.tagName)));
    const baseline=elements.map(el=>{const c=getComputedStyle(el);return {el,style:el.getAttribute('style'),font:parseFloat(c.fontSize),line:c.lineHeight,text:(el.getAttribute('aria-label')||el.textContent||el.getAttribute('placeholder')||'').trim().slice(0,100)};});
    window.__cold287Text=baseline;
    for(const x of baseline){x.el.style.setProperty('font-size',x.font*2+'px','important');if(x.line!=='normal')x.el.style.setProperty('line-height',String(parseFloat(x.line)/x.font),'important');}
    const visible=baseline.filter(x=>x.el.getBoundingClientRect().width&&x.el.getBoundingClientRect().height);
    return {method:'Each text-bearing HTML element and native input receives twice its pre-resize computed font size; existing line-height ratio preserved. CSS zoom and transform are untouched. Styles are removed before each viewport change.',innerWidth,innerHeight,dpr:devicePixelRatio,bodyWidth:document.body.scrollWidth,count:visible.length,samples:visible.slice(0,45).map(x=>({tag:x.el.tagName,text:x.text,before:x.font,after:parseFloat(getComputedStyle(x.el).fontSize),lineBefore:x.line,lineAfter:getComputedStyle(x.el).lineHeight})),allDoubled:visible.every(x=>Math.abs(parseFloat(getComputedStyle(x.el).fontSize)-x.font*2)<0.05)};
  });
}
