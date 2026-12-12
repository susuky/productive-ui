const {entries,viewports,input,save,snap,pause,visible,run}=require('./shared.cjs')
const active=p=>p.evaluate(()=>{const e=document.activeElement;return [e.tagName,e.id,e.getAttribute('aria-label')||e.getAttribute('title'),e.tagName==='BODY'?null:e.innerText?.slice(0,30),e.value]})
const piece=(p,id)=>p.locator('button[aria-label*="'+id+'"][aria-label*="mm"]').first()
async function keyTo(p,id,trace){for(let i=0;i<32;i++){const k=await active(p);trace.push(k);if(k[1]===id)return;await p.keyboard.press('Tab')}throw Error('tab did not reach '+id)}
async function shift(p,id,v,mobile,trace){if(mobile)await p.locator('#'+id).tap();else await keyTo(p,id,trace);await p.keyboard.press('Control+a');await p.keyboard.type(''+v)}
async function drag(p,target,dx,dy,record){const r=await target.boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2, tx=x+dx*r.width/120,ty=y+dy*r.height/120
record.drag={from:[x,y],to:[tx,ty],box:r};const ms=await p.context().newCDPSession(p)
async function finger(type,x,y){await ms.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1,radiusX:4,radiusY:4,force:0.8}]})}
await finger('touchStart',x,y);await pause(p,80);for(let i=1;i<=12;i++){await finger('touchMove',x+(tx-x)*i/12,y+(ty-y)*i/12)}await finger('touchEnd');await pause(p,240);await ms.detach()}
async function test(fresh,alias,viewport){const mobile=viewport[0]<600,trace=[],errors=[],name='visual/'+alias+'-'+viewport.join('x'),record={viewport,alias,trace,errors}
const p=await fresh(alias,viewport,errors)
const shot=async suffix=>{await pause(p,180);await snap(p,name+'-'+suffix);record[suffix]=await visible(p)}
try{if(mobile){
await piece(p,'P01').tap();await pause(p,200);record.afterTap=await visible(p)
if(!await p.locator('#shelf').isVisible())await p.getByText('Edit position',{exact:true}).tap()
await pause(p,200);await p.locator('#shelf').tap();await p.locator('#shelf').selectOption('S2')
}else{await keyTo(p,'shelf',trace);await p.keyboard.press('ArrowDown')}
const apply=async ({x,y})=>{await shift(p,'x',x,mobile,trace);await shift(p,'y',y,mobile,trace)
if(mobile)await p.getByRole('button',{name:/^(Apply position|Move( piece)?)$/i}).tap()
else {await p.keyboard.press('Tab');trace.push(await active(p));await p.keyboard.press('Enter')}}
await apply(input.overlap);await shot('overlap')
await apply(input.valid);await shot('applied')
if(mobile){await p.locator('#download').scrollIntoViewIfNeeded();await shot('changed');await piece(p,'P01').scrollIntoViewIfNeeded();await shot('result')}
else {record.changed=record.applied;await snap(p,name+'-changed')}
}catch(e){errors.push(e.stack||String(e));await shot('exception')}finally{await p.context().close()}
if(mobile){const d=await fresh(alias,viewport,errors)
try{const target=piece(d,'P01');await target.tap();await pause(d,180);await target.scrollIntoViewIfNeeded();await drag(d,target,65,0,record);await snap(d,name+'-drag');record.dragResult=await visible(d)}catch(e){errors.push(e.stack||String(e))}finally{await d.context().close()}}
save(name+'-actions.json',record);const where=s=>s?.controls.filter(c=>c[2]?.includes('P01')&&c[2]?.includes('mm')).map(c=>c[2])
console.log(alias,viewport.join('x'),JSON.stringify({errors:errors.map(e=>e.slice(0,150)),moved:where(record.changed),dragged:where(record.dragResult),scroll:record.applied?.scrollY,trace:mobile?undefined:trace}))}
if(require.main===module)run(async fresh=>{for(const {alias} of entries)await Promise.all(viewports.map(v=>test(fresh,alias,v)))}).catch(e=>{console.error(e);process.exitCode=1})
module.exports={test,active,piece,keyTo,shift,drag}
