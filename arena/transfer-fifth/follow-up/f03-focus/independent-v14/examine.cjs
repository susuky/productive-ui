const {launch,editor,screens,selection,snapshot}=require('../replay-support/editor.cjs')
;(async()=>{const b=await launch();try{
const {page:p,open,act,settle,save}=await editor(b,'../reviewed-v14/site',screens[2]);await open(process.argv[2]||"Pebble.svg","stern");await act('#svgcontent #stern');await settle()
console.log(await selection(p),await p.locator('#svgcontent').innerHTML())
for(let e of await p.locator('[id^=rect_], #elem_id,#elem_class,#angle,#selected_x,#palette-toggle,#tools_rect,#main_button').all()) if(await e.isVisible())console.log((await e.evaluate(x=>[x.outerHTML.slice(0,220),x.shadowRoot?.innerHTML.split('</style>').pop().trim().slice(-500)])).join('\n'))
await act('#palette-toggle');await settle();console.log(await p.evaluate(()=>[...document.querySelectorAll('[id*=palette],button,input,dialog')].filter(e=>e.getBoundingClientRect().width).map(e=>e.outerHTML.slice(0,200))))
await p.screenshot({path:'palette.png'})
}finally{await b.close()}})()
