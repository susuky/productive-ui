require('./host.cjs')(async open=>{
 const {p,act,shot,stats,load,shape,touch}=await require('./flow.cjs')(open,320,480,'-touch')
 const ctrl=key=>p.locator('se-palette #'+key)
 await act(ctrl('open'))
 await act(ctrl('swatches').locator('[data-rgb="#007fff"]'))
 p.on('console',msg=>console.log(msg.text().slice(0,210)))
 await p.evaluate(()=>{
   for(const evt of ['touchstart','touchend','mousedown','mouseup','click']){
     document.addEventListener(evt, e=>console.log(evt, e.composedPath().slice(0,7).map(n=>n.id||n.tagName||'shadow').join('>'),e.clientX,e.clientY,'mode',svgEditor.svgCanvas.getMode()),true)
   }
 })
 for (const el of ['#tools_rect','#tools_rect .menu-button','#tools_rect .handle','#tools_rect img','#tools_ellipse .menu-button'])console.log(el,await p.locator(el).first().boundingBox())
 await shot('before')
 await act('#tools_rect')
 console.log(await stats())
 await shot('first')
 await act('#tools_rect .menu-button')
 console.log(await stats())
 await shot('second')
 await act('#tools_ellipse .menu-button')
 console.log(await stats())
 await shot('third')
})
