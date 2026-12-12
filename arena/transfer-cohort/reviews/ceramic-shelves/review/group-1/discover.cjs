const {entries,viewports,save,snap,pause,visible,run}=require('./shared.cjs')
const {piece,active}=require('./practice.cjs')
run(async fresh=>{for(const {alias} of entries)await Promise.all([viewports[0],viewports[1],viewports[2]].map(async viewport=>{const errors=[],p=await fresh(alias,viewport,errors),name='visual/'+alias+'-'+viewport.join('x')+'-shortcut',data={alias,viewport,errors}
try{const target=piece(p,'P01')
if(viewport[0]===1440){data.focus=[];for(let j=0;j<12;j++){await p.keyboard.press('Tab');const k=await active(p);data.focus.push(k);if(k[2]?.includes('P01'))break}
await p.keyboard.press('ArrowRight');await pause(p,150);data.afterRight=await visible(p)
}else{await target.tap();await pause(p,150);const vase=piece(p,'P02'), r=await vase.boundingBox(),scale=r.width/80
const pt=()=>({x:r.x+(80-25)*scale,y:r.y+(250-20)*scale});data.pt=pt();if(data.pt.y>=viewport[1]-62){await vase.evaluate(el=>el.scrollIntoView({block:'start'}));await pause(p,300);const b=await vase.boundingBox();data.pt.y+=b.y-r.y}
await p.touchscreen.tap(data.pt.x,data.pt.y);await pause(p,200)}
await snap(p,name);data.result=await visible(p);data.newPosition=await target.getAttribute('aria-label');console.log(alias,viewport.join('x'),data.newPosition,errors)}catch(e){errors.push(e.stack||String(e))}finally{await p.context().close();save(name+'.json',data)}}))}).catch(e=>{console.error(e);process.exitCode=1})
