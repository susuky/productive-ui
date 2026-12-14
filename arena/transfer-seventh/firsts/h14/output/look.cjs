require('./browser.cjs')(async({open,snap,widths})=>{
 for (const w of widths) {
   const p=await open(w);
   await snap(p,'layout-'+w);
   console.log(w, await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.offsetWidth&&e.scrollWidth>e.clientWidth+4&&e.clientWidth).map(e=>[e.tagName,e.className,e.id,e.clientWidth,e.scrollWidth])));
   await p.context().close();
 }
});
