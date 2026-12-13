const {launch,screens,editor}=require('../../../private/svg/editor.cjs')
;(async()=>{
const b=await launch();try{await Promise.all(screens.map(async sz=>{
const {page:p,open,act,settle}=await editor(b,'../app/dist/editor',sz)
await open('../../../private/svg/fixtures/tags.svg','tag')
await p.waitForTimeout(400)
await act('#palette-toggle');await settle()
await p.screenshot({path:sz[0]+'-palette.png'})
await act('#palette-new');await settle()
await p.screenshot({path:sz[0]+'-dialog.png'})
console.log(sz,await p.evaluate(()=>Array.from(document.querySelectorAll('#palette-rows input[type=text]'),i=>i.value)))
await p.context().close()}))}finally{await b.close()}
})()
