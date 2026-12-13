const {run,screens,flow}=require('./basics.cjs')
run(async()=>{await flow(screens[0],'list',async r=>{
 await r.shape('block77');await r.shape('dot91',true);await r.button('#palette-toggle')
 console.log(await r.p.evaluate(()=>Array.from(document.querySelectorAll('[id^="palette-"]')).filter(e=>e.offsetWidth).map(e=>[e.id,e.outerHTML.slice(0,250)])))
})})
