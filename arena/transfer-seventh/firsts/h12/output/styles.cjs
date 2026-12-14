const actions = require('./actions.cjs')
require('./host.cjs')(async start=>{
 const {p,click,shot,nativeOpen,key,wait}=await actions(start,320)
 async function style(...selectors) {console.log(await p.evaluate(sels=>sels.map(sel=>{const e=document.querySelector(sel), s=getComputedStyle(e),r=e.getBoundingClientRect();return [sel,s.display,s.visibility,s.opacity,s.color,s.backgroundColor,s.position,s.zIndex,s.width,s.height,r.x,r.y,document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.tagName]}),selectors))}
 await style('#compare','#pin-before','#undo_button','#redo-button','#notice','#left_mobile_menu_button')
 await nativeOpen('input/fixtures/harbor-draft.json');await click('#pin-before');await click('#compare');await wait();await style('#review','#seam','#proof-pixels','.grip','#new-pin','.modes button')
 console.log(await p.evaluate(()=>document.elementsFromPoint(innerWidth/2,innerHeight/2).map(e=>e.id)))
 await click('#back-editor');await click('#more-menus');await shot('more');await click('#main_menu_0_1');await shot('edit-menu');
})
