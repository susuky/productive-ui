require('./browser.cjs')(async open=>{
 const p=await open(320,480)
 await p.locator('#storage_ok').tap()
 await p.waitForTimeout(300)
 p.on('console',m=>{ if(m.type()==='log')console.log(m.text())})
 await p.evaluate(()=>{
   for(const t of ['touchstart','touchend','click','mousedown','mouseup']) document.addEventListener(t,e=>console.log(t,e.target.id,e.composedPath()[0].nodeName,svgEditor.svgCanvas.getMode()),true)
   const c=svgEditor.svgCanvas
   const orig=c.setMode.bind(c)
   c.setMode=function (mode){console.log('mode set',mode,new Error().stack.split('\n').slice(1,5).join(' '));return orig(mode)}
 })
 console.log(await p.locator('#tools_rect').boundingBox())
 await p.locator('#tools_rect .menu-button').tap()
 await p.waitForTimeout(250)
 console.log('mode after',await p.evaluate(()=>svgEditor.svgCanvas.getMode()))
 await p.screenshot({path:'output/320-after-tap.png'})
})
