const e=require('../replay-support/editor.cjs');
(async()=>{let b=await e.launch();try{
let {page:p,open,act,settle}=await e.editor(b,'../reviewed-v23/site',e.screens[0])
await open('Atoll 77.svg','ice')
console.log(await p.locator('#svgcontent').innerHTML())
await act('#ice');await settle()
for (let sel of ['#elem_id','#opacity','#selected_x','#text','#main_button','#tool_undo','#palette-toggle']) console.log(await p.locator(sel).evaluate(x=>x.outerHTML.slice(0,240)+' '+x.shadowRoot?.innerHTML.slice(-490)))
await act('#palette-toggle')
console.log(await p.evaluate(()=>[...document.querySelectorAll('[id]')].filter(d=>d.offsetWidth>0&&/palette|swatch|color/.test(d.id)).map(d=>d.outerHTML.slice(0,180))))
await p.screenshot({path:"shots/palette.png"})
}finally{await b.close()}})()
