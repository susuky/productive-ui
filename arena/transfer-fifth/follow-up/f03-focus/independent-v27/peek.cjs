const {launch,screens,editor,snapshot}=require('../replay-support/editor.cjs');
const fs=require('fs');
(async()=>{let b=await launch();try {
let {page:p,act,settle,open}=await editor(b,'../reviewed-v27/site',screens[2]);p.setDefaultTimeout(1900)
let shot=async tag=>{await p.screenshot({path:'ui-'+tag+'.png'})}
const visible=()=>p.evaluate(()=>[...document.querySelectorAll('*')].filter(e=>e.shadowRoot||e.id&&/file|save|title|layer|name|text|undo|redo/.test(e.id)).map(e=>[e.tagName,e.id,e.shadowRoot?.innerHTML.replace(/<style[\s\S]*?<\/style>/g,'').slice(-180),e.innerText?.slice(0,40)]))
await open('inputs/Larch-Pier.svg','jetty')
await shot("open");console.log("DOM",JSON.stringify(await visible()).slice(0,2600))
await act("#svgcontent #jetty");await shot("selected")
console.log("fields",await p.evaluate(()=>["rect_width","angle","selected_x","elem_id","rect_rx","tool_undo","tool_redo"].map(id=>{let e=document.getElementById(id);return [e.outerHTML.slice(0,250),e.parentElement.outerHTML.slice(0,420),e.shadowRoot?.innerHTML.slice(-420)]})))
await act("#palette-toggle");await shot("pal");await act("#palette-new");await shot("new");
console.log("new",await p.locator("#palette-name").evaluate(e=>e.parentElement.parentElement.outerHTML.slice(0,2000)));await act("#palette-cancel")
if(await p.locator("#palette-new").isVisible())await act('#palette-toggle')
await act("#sidepanel_handle");await shot('layers');await act("#layer_new");await shot("create")
console.log('prompt',JSON.stringify(await visible()).slice(-1600))
}finally{await b.close()}})()
