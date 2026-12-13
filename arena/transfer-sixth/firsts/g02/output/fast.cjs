require('./harness.cjs')(async open=>{
const u=await open(390,640);
const client=await u.context().newCDPSession(u);
async function touch(type,x,y) {await client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})}
for(const mode of ['none','touchstart','pointerdown','touchmove']) {
await u.reload();await u.waitForSelector('#list button');
await u.evaluate(mode=>{if(mode!='none')document.querySelector('#paper').addEventListener(mode,e=>e.preventDefault(),{passive:false});
window.events=[];for(const t of ['pointerdown','gotpointercapture','pointermove','pointerup','pointercancel','lostpointercapture','touchstart','touchmove','touchend','mousedown','mouseup','click'])document.addEventListener(t,e=>window.events.push([e.type,e.clientX,e.clientY,e.target.tagName,e.target.id,document.querySelector('input[name=x]').value]),true)},mode);
const box=await u.locator('#paper').boundingBox(), step=box.width/210;
const cx=box.x+154*step,cy=box.y+38*step;
await touch('touchStart',cx,cy);await touch('touchMove',cx-step*16,cy+step*3);await touch('touchEnd');

await u.tap('#undo');
await u.waitForTimeout(200);console.log(mode,await u.evaluate(()=>window.events.map(e=>e[0])));console.log(await u.inputValue('input[name=x]'));
}
})
