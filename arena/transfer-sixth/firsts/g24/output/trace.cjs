require('./serve.cjs')(async(make,url)=>{
let p=await make(1440);await p.goto(url);await p.locator('g.node').first().waitFor();await p.waitForTimeout(120);
await p.evaluate(()=>{window.logs=[];for(const type of ['pointerdown','mousedown','mouseup','click','dblclick','pointerup','pointercancel'])window.addEventListener(type,e=>logs.push([type,e.clientX,e.clientY,e.target.tagName,e.target.closest('g')?.id,e.target.closest('g.node')?.dataset.nodeId]),true)});
await p.locator('g.node[data-node-id="check_east"] text:first-of-type').click();await p.locator('#note').fill('a');
for(const i of [3,10,40,65]){let box=await p.locator('g.node[data-node-id="check_west"]').boundingBox();console.log(box);await p.mouse.click(box.x+i,box.y+box.height/2);console.log(await p.evaluate(()=>[logs.splice(0),document.getElementById('nodes').value]));await p.waitForTimeout(300)}
})
