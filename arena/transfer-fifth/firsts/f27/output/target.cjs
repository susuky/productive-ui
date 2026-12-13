require('./browser.cjs')(async ({page,tap,grab,width})=>{
 await tap('#storage_ok');await page.waitForTimeout(280)
 page.on('console',c=>console.log(c.text().slice(0,450)))
 await page.evaluate(()=>{
  const c=window.svgEditor.svgCanvas
  for(const event of ['mousedown','mouseup','touchstart','touchend','click','modeChange'])document.addEventListener(event,e=>console.log(event,e.target.id,c.getMode(),e.composedPath()[0].outerHTML?.slice(0,120),e.target.pressed,e.target.opened,e.clientX,e.clientY),true)
  const previous=c.setMode
  c.setMode=function(mode,...args){console.log(mode,String(new Error().stack).split('\n').slice(2,5).join(' '));return previous.call(this,mode,...args)}
 })
 await tap('#tools_rect .button-icon');await page.waitForTimeout(210);await grab('rect-active')
 await tap('#tool_line')
 await tap('#tools_ellipse .button-icon')
},[[320,480],[1280,800]])
