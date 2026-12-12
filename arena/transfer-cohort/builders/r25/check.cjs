const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const url='file://'+process.cwd()+'/app/index.html';
const key='ceramic-shelves-v1';
const saved=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const load=JSON.parse(fs.readFileSync('app/load.json'));
const item=(p,id)=>p.locator('[data-piece="'+id+'"]');
const board=(p,s)=>p.locator('[data-shelf="'+s+'"]');
async function target(p,s,x,y){
 const box=await board(p,s).boundingBox();
 return [box.x+x*box.width/420,box.y+y*box.height/360];
}
async function drag(p,id,s,x,y,kind='mouse'){
 const a=await item(p,id).boundingBox();
 const from=[a.x+a.width/2,a.y+a.height/2];
 const to=await target(p,s,x,y);
 if(kind==='mouse'){
 await p.mouse.move(...from);await p.mouse.down();await p.mouse.move(...to,{steps:12});await p.mouse.up();
 }else{
 const gesture=await p.context().newCDPSession(p);
 const send=(type,pt)=>gesture.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[{x:pt[0],y:pt[1]}]:[]});
 await send('touchStart',from);
 await send('touchMove',[(from[0]+to[0])/2,(from[1]+to[1])/2]);await send('touchMove',to);await send('touchEnd');
 await gesture.detach();
 }
}
async function position(p,s,x,y){
 await p.selectOption('#shelf',s);await p.fill('#x',String(x));await p.fill('#y',String(y));await p.press('#y','Enter');
}
(async()=>{
const browser=await chromium.launch();
const issues=[];
const create=async(width=1440,height=920)=>{
 const p=await browser.newPage({viewport:{width,height},isMobile:width<400,hasTouch:width<400});
 p.on('pageerror',e=>issues.push(String(e)));p.setDefaultTimeout(2400);
 await p.goto(url);
 return p;
};
try{
 const p=await create();
 await drag(p,'P01','S1',250,195);
 console.log('overlap after release',await p.locator('.feedback').allTextContents());
 assert.match(await p.locator('.feedback').first().textContent(),/Overlaps/);
 assert.equal(await saved(p),null);
 await drag(p,'P02','S1',160,150);
 assert.match(await p.locator('.feedback').first().textContent(),/clearance/);
 assert.equal(await saved(p),null);
 await drag(p,'P01','S1',25,220);
 assert.match(await p.locator('.feedback').first().textContent(),/Outside/);
 assert.equal(await saved(p),null);
 await drag(p,'P01','S1',120,225);
 let d=await saved(p);
 console.log('drag',d?.pieces[0]);
 assert.ok(Math.abs(d.pieces[0].x-60)<=1&&Math.abs(d.pieces[0].y-165)<=1);
 await drag(p,'P01','S2',310,200);
 assert.equal((await saved(p)).pieces[0].shelfId,'S2');
 await p.reload();await p.click('#undo');assert.deepEqual((await saved(p)).pieces,d.pieces);
 await p.click('#undo');assert.deepEqual((await saved(p)).pieces,load.pieces);
 await p.click('#redo');assert.deepEqual((await saved(p)).pieces,d.pieces);
 await p.click('#undo');
 console.log('Pass desktop drags, collision, bounds, height, reopen, undo, redo');
 await item(p,'P01').press('Enter');
 assert.equal(await p.evaluate(()=>document.activeElement.id),'shelf');
 await position(p,'S1',70,135);
 d=await saved(p);assert.equal(d.pieces[0].x,70);assert.equal(d.pieces[0].y,135);
 for(const [x,y,error] of [[71,135,'Overlaps'],[301,0,'Outside'],[0,241,'Outside'],[-1,0,'Outside'],['',0,'Enter']]){
   await position(p,'S1',x,y);
   assert.match(await p.locator('#invalid').textContent(),new RegExp(error));assert.deepEqual(await saved(p),d);
 }
 await position(p,'S2',300,240);
 d=await saved(p);assert.equal(d.pieces[0].shelfId,'S2');assert.equal(d.pieces[0].x,300);assert.equal(d.pieces[0].y,240);
 await item(p,'P02').press('Enter');
 await position(p,'S1',5,5);assert.match(await p.locator('#invalid').textContent(),/clearance/);assert.deepEqual(await saved(p),d);
 console.log('Pass keyboard shelf changes, touching edges, empty and invalid input, clearance');
 const note='New "plate"\n下一行 <&>';
 await p.click('[data-note="P03"]');await p.fill('#note textarea',note);await p.click('[value=save]');
 const download=p.waitForEvent('download');await p.click('#download');
 const file=await download;
 const data=JSON.parse(fs.readFileSync(await file.path()));
 assert.deepEqual(data,await saved(p));assert.equal(data.pieces[2].note,note);
 const newPage=await create();const open=async(data)=>newPage.setInputFiles('#import',{name:'load.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
 await open(data);await newPage.waitForFunction(()=>document.querySelector('#undo').disabled===false);
 assert.deepEqual(await saved(newPage),data);
 await newPage.click('#undo');assert.deepEqual((await saved(newPage)).pieces[2],load.pieces[2]);assert.equal((await saved(newPage)).pieces[0].shelfId,'S2');
 await newPage.click('#undo');assert.equal((await saved(newPage)).pieces[0].x,70);
 await open({...load,pieces:[]});await newPage.waitForSelector('.empty');assert.equal(await newPage.locator('.surface').count(),2);
 await newPage.reload();assert.equal(await newPage.locator('.block').count(),0);
 await open(load);await newPage.waitForSelector('.block');assert.deepEqual((await saved(newPage)).pieces,load.pieces);
 console.log('Pass note edit, export, import on new profile, undo note and move, empty and original loads');
 for(const [width,height] of [[390,844],[320,640]]){
  const m=await create(width,height);
  assert.equal(await m.evaluate(()=>document.documentElement.scrollWidth),width);
  await drag(m,'P01','S1',90,200,'touch');
  const first=(await saved(m)).pieces[0];
  assert.ok(Math.abs(first.y-140)<=1);
  await m.tap('#undo');
  await drag(m,'P01','S2',340,60,'touch');
  assert.equal((await saved(m)).pieces[0].shelfId,'S2');
  await m.tap('#undo');
  await item(m,'P02').tap(); await m.tap('#mobileEdit');
  await position(m,'S1',10,10);
  await m.screenshot({path:'form'+width+'.png'});
  assert.match(await m.locator('#invalid').textContent(),/clearance/);
  await position(m,'S2',330,260);
  assert.equal((await saved(m)).pieces[1].x,330);
  assert.equal(await m.locator('#sheet').isVisible(),false);
  console.log('Pass',width,'touch drag, transfer, precise editor and error.');
 }
}finally{console.log({issues});await browser.close();assert.deepEqual(issues,[])}
})().catch(err=>{console.error(err);process.exitCode=1})
