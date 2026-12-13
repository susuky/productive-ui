const {launch,screens,editor}=require('../../../private/svg/editor.cjs')
;(async()=>{
const b=await launch();try{await Promise.all(screens.map(async sz=>{
const {page:p,open,act,settle}=await editor(b,'../app/dist/editor',sz)
await open('../../../private/svg/fixtures/tags.svg','tag')
await p.screenshot({path:sz[0]+'-initial.png'})
console.log(sz,await p.evaluate(()=>[innerWidth,innerHeight,[...document.querySelectorAll('[id]')].filter(el=>/(palette|text|redo|undo|label|multi|select|rect)/i.test(el.id)&&el.getBoundingClientRect().width).map(el=>[el.id,el.tagName,el.tabIndex,el.title])]))
await p.context().close()}))}finally{await b.close()}
})()
