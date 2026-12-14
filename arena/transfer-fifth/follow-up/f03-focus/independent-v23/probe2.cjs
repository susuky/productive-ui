const e=require('../replay-support/editor.cjs');
(async()=>{let b=await e.launch();try{
let {page:p,open,act,settle}=await e.editor(b,'../reviewed-v23/site',e.screens[0])
await open('Atoll 77.svg','ice')
await act('#ice');await settle()
console.log(await e.selection(p),await p.evaluate(()=>[...document.querySelectorAll('se-spin-input, se-input')].filter(d=>d.offsetWidth>0).map(d=>d.outerHTML)))
console.log(await p.locator('#opacity elix-number-spin-box').evaluate(d=>d.shadowRoot.innerHTML.slice(-830)))
await act('#palette-toggle');await act('#palette-new');await settle()
console.log(await p.evaluate(()=>[...document.querySelectorAll('dialog,[role=dialog],#palette-dock input,#palette-dock button')].filter(d=>d.offsetWidth>0).slice(0,10).map(x=>x.outerHTML.slice(0,2400))))
await p.screenshot({path:"shots/new.png"})
await p.keyboard.press("Escape");await settle();await p.locator('#foam').dblclick();await settle()
console.log(await p.evaluate(()=>[document.activeElement.id,document.querySelector('#text').value,Array.from(document.querySelectorAll('#selectorParentGroup *')).filter(d=>/select.*text|cursor|highlight/i.test(d.id)).map(d=>d.outerHTML.slice(0,430)),document.querySelector('#svgcanvas').innerHTML.slice(-600)]))
}finally{await b.close()}})()
