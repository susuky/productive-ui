const {launch,screens,editor,snapshot}=require('../replay-support/editor.cjs');
(async()=>{let b=await launch();try {
let {page:p,act,settle,open}=await editor(b,'../reviewed-v27/site',screens[2]);p.setDefaultTimeout(2100)
let shot=async tag=>{await p.screenshot({path:'ui-'+tag+'.png'})}
await open('inputs/Larch-Pier.svg','jetty')
await act("#svgcontent #jetty")
console.log("selected",await p.evaluate(()=>[document.querySelector('#svgcontent').outerHTML.slice(0,550),window.svgEditor.svgCanvas.getSelectedElements().filter(Boolean).map(el=>el.id), Array.from(document.querySelectorAll('[id]')).filter(e=>/title|filename|docname|file_name|doc_name/.test(e.id)).map(e=>e.outerHTML.slice(0,85)),document.querySelector('#rect_width').shadowRoot.querySelector('elix-number-spin-box').shadowRoot.innerHTML.slice(-610)]))
await act("se-text#sidepanel_handle");await shot('layers');await act("se-button#layer_new");await shot("create")
console.log('prompt',await p.evaluate(()=>Array.from(document.querySelectorAll('*')).filter(e=>e.shadowRoot&&e.shadowRoot.querySelector('dialog[open],input[type=text], #prompt')).map(e=>[e.tagName,e.id,e.shadowRoot.innerHTML.slice(-850)]).slice(-3)))
}finally{await b.close()}})()