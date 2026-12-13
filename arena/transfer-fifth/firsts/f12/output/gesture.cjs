require('./base.cjs')(async(b,url)=>{
const {p,hit,snap} = await require('./open.cjs')(b,url,320,480)
p.on('console',e=>console.log(e.text()))
await p.evaluate(()=> {
for(const evt of ['touchstart','touchend','click','mousedown','mouseup']) {
document.addEventListener(evt,e=>console.log(evt,e.target.nodeName,e.target.id,e.composedPath()[0].className,svgEditor.svgCanvas.getMode()),true)}
})
console.log('bounds',await p.locator('#tools_rect').boundingBox(),await p.locator('#tools_rect .menu-button').boundingBox())
await hit('#tools_rect')
await p.waitForTimeout(250)
console.log('mode',await p.evaluate(()=>svgEditor.svgCanvas.getMode()))
await snap('gesture')
await hit('#tools_ellipse .menu-button')
await p.waitForTimeout(250)
console.log('mode2',await p.evaluate(()=>svgEditor.svgCanvas.getMode()))
})
