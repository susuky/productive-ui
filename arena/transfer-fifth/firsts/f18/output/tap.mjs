import {run,snap,load,sail,act} from './base.mjs'
await run(async make=>{
const p=await make(320,480);await load(p);await sail(p);p.on('console',m=>console.log(m.text()))
await p.evaluate(()=>{for(const event of ['click','touchstart','touchend','mousedown','mouseup','modeChange'])document.addEventListener(event,e=>{console.log(event,e.target.id,e.composedPath()[0].className,svgEditor.svgCanvas.getMode(),tools_rect.pressed,tools_rect.activeSlot.id)},true)})
await act(p,'#tools_rect .menu-button')
await p.waitForTimeout(450)
console.log(await p.evaluate(()=>svgEditor.svgCanvas.getMode()))
})
