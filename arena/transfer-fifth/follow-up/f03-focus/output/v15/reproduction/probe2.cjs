const {launch,editor,screens,selection,snapshot}=require('../replay-support/editor.cjs')
;(async()=>{const b=await launch();try{await Promise.all(screens.map(async size=>{
const {page:p,open,act,settle,save}=await editor(b,'../reviewed-v14/site',size);p.setDefaultTimeout(1600)
await open("Pebble.svg","stern");await act('#svgcontent #stern');await settle()
const state=async(name)=>console.log(size[0],name,await selection(p), await p.evaluate(()=>[document.activeElement.id,document.querySelector('#text').value,document.querySelector('#text').selectionStart,window.svgEditor.svgCanvas.getMode()]))
if(size[0]===390)console.log('buttons',await p.locator('#selected_x elix-number-spin-box').evaluate(e=>e.shadowRoot.innerHTML.slice(0,1400)),await p.locator('#main_button').innerHTML())
let el=p.locator('#svgcontent #code'),{x,y,width:w,height:h}=await el.boundingBox()
if(size[0]<600){await p.touchscreen.tap(x+w/2,y+h/2);await p.touchscreen.tap(x+w/2,y+h/2)}else await el.dblclick()
await state('double');await settle();await state('double-settle')
await p.keyboard.press("Escape");await act('#tool_text');await act('#svgcontent #code');await state('text');await p.keyboard.press('End');await p.keyboard.type('xyz');await state('texted');await p.keyboard.press("Escape")
if(size[0]===320){await act('#tool_layerView');await settle();console.log('layers',await p.evaluate(()=>[...document.querySelectorAll('[id*="layer"],[id*="Layer"],dialog')].filter(e=>e.getBoundingClientRect().width).map(e=>e.outerHTML.slice(0,140))));await p.screenshot({path:'layer.png'})}
})).catch(console.error)}finally{await b.close()}})()
