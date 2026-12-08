from pathlib import Path
repo=Path('/home/nvidia/ping/productive-ui'); W=repo/'.artifacts/integration-318-exact-source'
D=repo/'docs/reviews/v08/interface-refinement-319'; E=repo/'evidence/v08/interface-refinement-319'
p=W/'docs/studies/plain-brief-bookshop/refinement-18/evolution.css'
(E/'bookshop-cart-before-width-correction.css').write_text(p.read_text())
p.write_text(p.read_text()+'\n/* Use the available page width when the native vertical scrollbar remains. */\n@media(max-width:760px){dialog.sheet{width:100%;max-width:100%}}\n')
script=(D/'reflow-final-check.cjs').read_text()
script=script.replace('await page.bringToFront();','await page.bringToFront();\n await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{}))));',1)
script=script.replace('-final-','-settled-').replace('reflow-final-319.json','reflow-settled-319.json')
script=script.replace('Two animation frames, unchanged viewport and text scale','Existing finite animations completed, then two animation frames; unchanged viewport and text scale')
script=script.replace('return rows;','return rows;',1)
last=script.rfind('return rows;')
assert last>=0
script=script[:last]+r"""
await closeChrome();await startChrome('first-use');globalThis.devMode=true;
await openProduct('bookshop');await page.setViewportSize({width:320,height:568});
await page.locator('#cartButton').click();
await screen('bookshop-settled-first-reservation-320');
const dialog=await page.locator('#modal').evaluate(e=>({rect:e.getBoundingClientRect().toJSON(),text:e.innerText,clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth}));
const fields=await page.locator('#modal input').evaluateAll(es=>es.map(e=>({id:e.id,name:e.name,type:e.type,min:e.min,value:e.value,labels:[...e.labels].map(l=>l.textContent.trim())})));
fs.writeFileSync(path.join(E,'bookshop-cart-width-and-fields.json'),JSON.stringify({dialog,fields},null,2));
return {reflow:rows.map(x=>({product:x.product,stage:x.stage,layout:x.layout})),dialog,fields};
"""+script[last+len('return rows;'):]
script="await startChrome('working');globalThis.devMode=true;for(const k of ['morrow','borrowed','manri'])await openProduct(k);\n"+script
(D/'settled-reflow-check.cjs').write_text(script)
print('Separate settled-animation capture and available-width correction prepared.')
