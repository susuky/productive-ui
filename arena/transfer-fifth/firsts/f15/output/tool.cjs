require('./base.cjs')(async ({p,hit})=>{
await p.evaluate(()=>{for(const type of ['touchend','click','pointerup'])document.addEventListener(type,e=>console.log('EVENT',type,e.target.id,e.composedPath()[0].className,svgEditor.svgCanvas.getCurrentMode()),true)})
p.on('console',msg=>console.log(msg.text().slice(0,150)))
for(const s of ['#tools_rect','#tools_rect .button-icon','#tools_rect .menu-button','#tool_line']){
console.log(s,await p.locator(s).boundingBox());await hit(s);await p.waitForTimeout(75);console.log('mode',await p.evaluate(()=>[svgEditor.svgCanvas.getCurrentMode(),document.getElementById('tools_rect').pressed,document.getElementById('tools_rect').opened]))}
},[320])
