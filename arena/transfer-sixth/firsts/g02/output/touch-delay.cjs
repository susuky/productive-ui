require('./harness.cjs')(async open=>{
const u=await open(390,640);
const client=await u.context().newCDPSession(u);
async function touch(type,x,y) {await client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})}
for(const mode of ['none']) {
await u.reload();await u.waitForSelector('#list button');
await u.evaluate(mode=>{document.querySelector('#paper').style.touchAction=mode;
window.events=[];for(const t of ['pointerdown','gotpointercapture','pointermove','pointerup','pointercancel','lostpointercapture','touchstart','touchmove','touchend','mousedown','mouseup','click'])document.addEventListener(t,e=>window.events.push([e.type,e.clientX,e.clientY,e.target.tagName,e.target.id,document.querySelector('input[name=x]').value]),true)},mode);
const box=await u.locator('#paper').boundingBox(), step=box.width/210;
const cx=box.x+154*step,cy=box.y+38*step;
await touch('touchStart',cx,cy);await touch('touchMove',cx-step*16,cy+step*3);await touch('touchEnd');
console.log('button before tap',await u.evaluate(()=>[document.querySelector('#undo').disabled,document.querySelector('#undo').title,document.querySelector('#undo').getBoundingClientRect()]));
await u.waitForTimeout(350); await u.tap('#undo'); await u.waitForTimeout(120);
console.log(mode,await u.evaluate(()=>window.events));console.log(await u.inputValue('input[name=x]'));
}
})
