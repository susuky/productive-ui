export async function reset(page) {await page.evaluate(()=>{document.getElementById('refinement294-text-only-style')?.remove();window.__refinement294TextSelectors=[];});}
export async function apply(page) {
 return page.evaluate(()=>{
  const selector=e=>{const parts=[];while(e&&e!==document.body){parts.unshift(e.tagName.toLowerCase()+':nth-child('+([...(e.parentElement?.children||[])].indexOf(e)+1)+')');e=e.parentElement;}return 'body > '+parts.join(' > ');};
  const elements=[...document.body.querySelectorAll('*')].filter(e=>e.namespaceURI==='http://www.w3.org/1999/xhtml'&&!['SCRIPT','STYLE','NOSCRIPT'].includes(e.tagName)&&([...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())||['INPUT','TEXTAREA','SELECT'].includes(e.tagName)));
  const items=elements.map(el=>{const c=getComputedStyle(el);return {selector:selector(el),before:parseFloat(c.fontSize),line:c.lineHeight,text:(el.getAttribute('aria-label')||el.textContent||el.getAttribute('placeholder')||'').trim().slice(0,100)};});
  const style=document.createElement('style');style.id='refinement294-text-only-style';style.textContent=items.map(x=>x.selector+'{font-size:'+x.before*2+'px!important;'+(x.line==='normal'?'':'line-height:'+parseFloat(x.line)/x.before+'!important;')+'}').join('\n');document.head.append(style);window.__refinement294TextSelectors=items;
  return {rules:items.length,innerWidth,innerHeight,dpr:devicePixelRatio};
 });
}
export async function measure(page) {
 return page.evaluate(()=>{const items=(window.__refinement294TextSelectors||[]).map(x=>{const el=document.querySelector(x.selector);const c=el?getComputedStyle(el):null;return {...x,after:c?parseFloat(c.fontSize):null,visible:!!el&&c.visibility!=='hidden'&&el.getBoundingClientRect().width>0&&el.getBoundingClientRect().height>0};}).filter(x=>x.visible);return {method:'External transient stylesheet doubles computed font-size for every text-bearing HTML element and input, preserving line-height ratio. Stylesheet does not touch editor DOM, CSS zoom or transforms. Measured after native screenshot.',innerWidth,innerHeight,dpr:devicePixelRatio,bodyWidth:document.body.scrollWidth,allDoubled:items.every(x=>Math.abs(x.after-x.before*2)<0.05),samples:items};});
}
