const {chromium}=require('playwright'), assert=require('node:assert/strict'),fs=require('node:fs');
const url='file://'+process.cwd()+'/app/index.html';
const get=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('ceramic-shelves-v1')));
const checkPos=async(p,id,shelfId,x,y)=>{const piece=(await get(p)).pieces.find(q=>q.id===id); assert.deepEqual([piece.shelfId,piece.x,piece.y],[shelfId,x,y]);};
const file=async(p,data)=>{await p.setInputFiles('#import',{name:'load.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});await p.waitForTimeout(100);};
async function drag(p,id,shelfId,x,y){
 const b=await p.locator('.board[data-shelf='+shelfId+']').boundingBox();
 const t=await p.locator('.tile[data-piece='+id+']').boundingBox();
 const from=[t.x+t.width*.26,t.y+t.height*.28];
 const to=[b.x+x*b.width/420+t.width*.26,b.y+y*b.height/360+t.height*.28];
 await p.mouse.move(...from);await p.mouse.down();await p.mouse.move(...to,{steps:10});await p.mouse.up();
}
async function set(p,x,y,shelf){
 if(shelf) await p.selectOption('#shelf',shelf);
 await p.fill('#x',String(x));await p.fill('#y',String(y));await p.press('#y','Enter');
}
;(async()=>{
 const b=await chromium.launch();
 try{
 const page=async(w=1366,h=768,hasTouch=false)=>{
  const p=await b.newPage({viewport:{width:w,height:h},hasTouch});
  p.setDefaultTimeout(3000);p.on('pageerror',err=>console.error(err));await p.goto(url);return p;
 };
 const p=await page();
 const initial=JSON.parse(fs.readFileSync('app/load.json'));
 await file(p,initial);
 await drag(p,'P01','S1',45,170);
 console.log('initial drag',(await get(p)).pieces[0]);
 await checkPos(p,'P01','S1',45,170);
 const valid=await get(p);
 for(const [id,shelf,x,y,reason] of [['P01','S1',200,150,'overlap'],['P01','S1',301,110,'Outside'],['P02','S1',12,4,'clearance']]){
  await drag(p,id,shelf,x,y);assert.deepEqual(await get(p),valid);
  const msg=await p.locator('.board[data-shelf='+shelf+'] .board-msg').textContent();
  console.log('drag blocked',id,msg,'form',await p.locator('#move-error').innerText());assert(msg.includes(reason));
  await p.screenshot({path:'checks/'+reason+'.png'});
 }
 await drag(p,'P01','S2',250,180);
 await checkPos(p,'P01','S2',250,180);
 await p.reload();await p.click('#undo');await checkPos(p,'P01','S1',45,170);
 await p.reload();await p.click('#redo');await checkPos(p,'P01','S2',250,180);
 console.log('cross + reload undo/redo');
 await set(p,70,135,'S1');await checkPos(p,'P01','S1',70,135);
 const touching=await get(p);
 for(const [x,y] of [[71,135],[301,0],[0,241],[-1,0],[0,-1],['',50]]){
  await set(p,x,y);assert.deepEqual(await get(p),touching);assert(await p.locator('#move-error').textContent());
 }
 await set(p,300,240,'S2');await checkPos(p,'P01','S2',300,240);
 await p.locator('.tile[data-piece=P01]').press('ArrowLeft');await checkPos(p,'P01','S2',299,240);
 await p.keyboard.press('Control+z');await checkPos(p,'P01','S2',300,240);
 await p.click('#move');assert.equal(await p.locator('#redo').isEnabled(),true);
 console.log('edges, coordinates, keyboard, unchanged Save');
 await p.click('[data-note=P03]');const nextNote='\n貼紙 — "A"\n2nd line  ';
 await p.fill('textarea',nextNote);await p.click('[value=save]');
 assert.equal((await get(p)).pieces[2].note,nextNote);
 assert.equal(await p.locator('#redo').isEnabled(),false);
 const dl=p.waitForEvent('download');await p.click('#download');await(await dl).saveAs('checks/actual.json');
 const actual=JSON.parse(fs.readFileSync('checks/actual.json'));
 assert.deepEqual(actual,await get(p));assert.deepEqual(actual.shelves,initial.shelves);assert.deepEqual(actual.pieces[1],initial.pieces[1]);
 let q=await page(390,844,true);
 await q.setInputFiles('#import','checks/actual.json');await q.waitForTimeout(90);assert.deepEqual(await get(q),actual);
 await q.reload();await q.tap('#undo');assert.deepEqual((await get(q)).pieces[2],initial.pieces[2]);
 await q.tap('#redo');await q.reload();assert.equal((await get(q)).pieces[2].note,nextNote);
 console.log('multiline note, native JSON, fresh context, saved undo/redo incl. note');
 await q.evaluate(()=>{const save=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('quota')};window.restore=()=>Storage.prototype.setItem=save});
 await q.tap('[data-note=P03]');await q.fill('textarea','retry');await q.tap('[value=save]');
 assert(await q.locator('#note-error').textContent());assert.deepEqual(await get(q),actual);
 await q.evaluate(()=>restore());await q.tap('[value=save]');assert.equal((await get(q)).pieces[2].note,'retry');
 await file(q,{...initial,pieces:[]});assert(await q.locator('#empty').isVisible());
 await q.reload();assert.equal(await q.locator('.tile').count(),0);assert.equal(await q.locator('.board').count(),2);
 await file(q,{});assert(await q.locator('#file-error').textContent());await file(q,initial);assert.equal(await q.locator('.tile').count(),4);
 console.log('failed write/retry, empty, invalid + populated import');
 for(const [w,h] of [[320,568],[390,844]]){
  const a=await page(w,h,true);
  await a.locator('.tile[data-piece=P01]').tap({position:{x:4,y:4}});
  const client=await a.context().newCDPSession(a);
  const box=await a.locator('.tile[data-piece=P01]').boundingBox(),board=await a.locator('.board').first().boundingBox();
  const x=box.x+box.width/2,y=box.y+box.height/2;
  async function touch(type,x,y){await client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});}
  await touch('touchStart',x,y);
  for(let i=1;i<=6;i++)await touch('touchMove',x+33*board.width/420*i/6,y+180*board.height/360*i/6);
  await touch('touchEnd');await a.waitForTimeout(100);
  console.log('touch',w,(await get(a))?.pieces[0]);await checkPos(a,'P01','S1',53,200);
  await a.screenshot({path:'checks/touch'+w+'.png'});
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1})
