import {run,fs,assert} from './host.mjs';
const sample=JSON.parse(fs.readFileSync('input/product/sample.json'));
async function getSvg(p,name){
 const event=p.waitForEvent('download');
 await p.locator('#download').click();const file=await event;
 const path='output/'+name+'.svg';await file.saveAs(path);return fs.readFileSync(path,'utf8');
}
const base=[];
for(const folder of ['input/product','site'])await run(async client=>{
 const p=await client(1440,900);
 for(const [i,name] of ['front','spare'].entries()){
   await p.locator('#pages button').nth(i).click();
   const xml=await getSvg(p,(folder==='site'?'final-':'original-')+name);
   if(folder==='site')assert.equal(xml,base[i]);else base.push(xml);
 }
},folder);
console.log('Both supplied page SVGs match original artwork and geometry exactly');
await run(async client=>{
 const p=await client(320,480);
 const f=n=>p.locator('input[name='+n+']');
 const active=()=>p.locator('#list button[aria-pressed=true]').innerText();
 const b=await p.locator('#paper [data-id=workshop]').boundingBox();
 await p.touchscreen.tap(b.x+3,b.y+4);assert.match(await active(),/Print workshop/);
 await p.screenshot({path:'output/bottom-item.png'});
 let vis=await p.locator('#list button[aria-pressed=true]').boundingBox();
 const nav=await p.locator('#list').boundingBox();
 assert(vis.y>=nav.y-1&&vis.y+vis.height<=nav.y+nav.height+1);
 const cdp=await p.context().newCDPSession(p);
 const point=await p.locator('#paper [data-id=workshop]').boundingBox();
 const coords={x:point.x+30,y:point.y+14};
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[coords]});
 for(let i=1;i<=5;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...coords,y:coords.y+3*i}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 assert.notEqual(await f('y').inputValue(),'153');await p.locator('#undo').tap();assert.equal(await f('y').inputValue(),'153');
 await p.locator('#toggle').tap();await p.locator('label:has([name="date"])').tap({position:{x:6,y:6}});
 assert.equal(await p.evaluate(()=>document.activeElement.name),'date');
 await p.locator('#toggle').tap();await f('x').fill('7.3');await f('x').blur();
 await p.evaluate(()=>{window.originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('blocked')}});
 await p.locator('#save').tap();assert.match(await p.locator('#toast').innerText(),/Export JSON/);
 assert.equal(await f('x').inputValue(),'7.3');
 await p.evaluate(()=>Storage.prototype.setItem=window.originalSetItem);await p.locator('#save').tap();await p.reload();await p.waitForSelector('#paper [data-id]');
 assert.equal(await f('x').inputValue(),'7.3');assert.match(await active(),/Print workshop/);
 console.log('Last row revealed, inner-edge tap, actual touch drag and undo, date label focus, failed save retry and reload pass');
 const custom=structuredClone(sample);custom.pages[1].stickers=custom.pages[0].stickers.slice(0,2).map((s,i)=>({...s,x:70,y:90,width:60,height:30,rotation:45,date:'',id:'item-'+i})); custom.selection={page:'p-spare',sticker:'item-0'};
 await p.locator('#file').setInputFiles({name:'coincident.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(custom))});
 await p.waitForSelector('#paper [data-id="item-0"]');
 assert.match(await p.locator('#warning').innerText(),/Overlaps #2/);
 await p.locator('#warning button').tap();assert.match(await p.locator('#warning').innerText(),/Overlaps #1/);
 const q=30/Math.sqrt(2);
 await f('x').fill(String(70+q));await f('y').fill(String(90-q));await f('y').blur();
 assert.match(await p.locator('#warning').innerText(),/Edge to edge/);
 await f('x').fill(String(70+q+Math.SQRT2));await f('y').fill(String(90-q-Math.SQRT2));await f('y').blur();
 assert.match(await p.locator('#warning').innerText(),/2 mm gap/);
 await p.setViewportSize({width:390,height:640});assert.match(await p.locator('#warning').innerText(),/2 mm gap/);
 await p.setViewportSize({width:1024,height:768});await p.waitForSelector('.properties #nudge');
 await p.setViewportSize({width:320,height:480});await p.waitForSelector('.inventory #nudge');
 assert.equal(await f('x').inputValue(),String(70+q+Math.SQRT2));
 console.log('Exact coincidence and duplicate undated labels, rotated edge contact and perpendicular 2 mm gap, responsive state pass');
});
