const {launch,screens,editor,snapshot}=require('../replay-support/editor.cjs');
(async()=>{let b=await launch();try {
let {page:p,act,settle,open}=await editor(b,'../reviewed-v27/site',screens[2]);p.setDefaultTimeout(2100)
let shot=async tag=>{await p.screenshot({path:'ui-'+tag+'.png'})}
p.on('dialog',async d=>{console.log('dialog',d.message());await d.accept('Cricket')});await act("se-text#sidepanel_handle");await act("se-button#layer_new");await settle();await shot("prompt2")
console.log('visible form',await p.locator('input:visible,dialog:visible,elix-dialog:visible, button:visible').evaluateAll(els=>els.map(e=>e.outerHTML.slice(0,180))));console.log('focus',await p.evaluate(()=>{let e=document.activeElement,a=[];while(e){a.push([e.id,e.localName]);e=e.shadowRoot?.activeElement}return a}))
}finally{await b.close()}})()