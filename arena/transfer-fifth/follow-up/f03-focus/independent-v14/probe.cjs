const {launch,editor,screens,selection,snapshot}=require('../replay-support/editor.cjs')
;(async()=>{const b=await launch();try{
const {page:p,open,act,settle,save}=await editor(b,'../reviewed-v14/site',screens[2]);p.setDefaultTimeout(1700)
await open("Pebble.svg","stern");await act('#svgcontent #stern');await settle()
console.log(await p.locator('#selected_x elix-number-spin-box').evaluate(e=>e.shadowRoot.innerHTML.split('</style>').pop().trim()),await p.locator('#selected_x input').count(), await p.locator('#elem_id input').count(),await p.locator('#title_panel').innerHTML())
await act('#selected_x input');await p.keyboard.press('Control+a');await p.keyboard.type('7.25mm');await p.keyboard.press('Enter');await settle();console.log('x',await p.locator('#svgcontent #stern').evaluate(e=>e.outerHTML),await p.locator('#selected_x input').inputValue(),await p.evaluate(()=>document.activeElement.id))
await act('#palette-toggle');await act('#palette-new');await settle();console.log(await p.evaluate(()=>[...document.querySelectorAll('button:not([data-color]),input,dialog,textarea')].filter(e=>e.getBoundingClientRect().width).map(e=>e.outerHTML.slice(0,180))))
await p.screenshot({path:'new.png'});await p.keyboard.press("Escape");if(await p.locator('#palette-dock').isVisible())await act('#palette-toggle')
for(let j=0;j<2;j++){await act('#svgcontent #code');console.log(await selection(p),await p.evaluate(()=>[document.activeElement.id,document.querySelector('#text').value,document.querySelector('#text').selectionStart]))}
await p.keyboard.press('End');await p.keyboard.type('tango');console.log('text',await p.locator('#svgcontent #code').textContent(),(await snapshot(p)).history)
await act('#tool_layerView');await settle(); console.log(await p.evaluate(()=>[...document.querySelectorAll('[id*="layer"],[id*="Layer"],dialog')].filter(e=>e.getBoundingClientRect().width).map(e=>e.outerHTML.slice(0,140))));await p.screenshot({path:'layer.png'})
}finally{await b.close()}})()
