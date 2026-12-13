const run=require('./harness.cjs')
run(async open=>{
 const p=await open(320,480)
 await p.load()
 await p.action('#sun')
 p.on('console',m=>console.log(m.text()))
 await p.evaluate(()=>{
 const e=document.getElementById('tools_rect')
 console.log(JSON.stringify(e.getBoundingClientRect()),JSON.stringify(e.shadowRoot.querySelector('.menu-button').getBoundingClientRect()),e.outerHTML)
 for(const type of ['touchstart','touchend','click','modechange','mousedown'])document.addEventListener(type,ev=>{
 const t=ev.changedTouches?.[0]||ev
 console.log(type,t.clientX,t.clientY,ev.target.id,ev.composedPath().map(e=>e.className||e.id||e.nodeName).slice(0,6).join(','),svgEditor.svgCanvas.getMode())
 queueMicrotask(()=>console.log('after',type,svgEditor.svgCanvas.getMode(),e.outerHTML.slice(0,150)))
 },true)
 })
 await p.action('#tools_rect');await p.waitForTimeout(180)
 await p.shot('rect-pick')
 await p.locator('#tools_rect .menu-button').tap({position:{x:9,y:10}})
 await p.waitForTimeout(260)
 await p.shot('rect-pick2')
})
