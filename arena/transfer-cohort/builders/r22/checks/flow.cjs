const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),seed=require('../app/load.json');
(async()=>{
const b=await chromium.launch();const url='file://'+process.cwd()+'/app/index.html';let page;
let errors=[];
async function fresh(width=1360,height=840,touch=false){
 const context=await b.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch});
 page=await context.newPage();
 page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(3500);await page.goto(url);
}
const get=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ceramic-shelves-v1')));
const msg=()=>page.innerText('#notice');
async function fields(id,shelf,x,y){
 await page.selectOption('#choice',id);await page.selectOption('#destination',shelf);
 await page.fill('#x',String(x));await page.fill('#y',String(y));await page.press('#y','Enter');
}
async function open(input){
 const file=typeof input==='string'?input:{name:'swap.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(input))};
 await page.setInputFiles('#import',file);await page.waitForFunction(()=>document.querySelector('#import').value==='');
}
async function drag(id,s,x,y,touch=false,portion=.5){
 let r=await page.locator('[data-id='+id+']').boundingBox();
 let t=await page.locator('[data-shelf='+s+']').boundingBox();
 let sx=r.x+r.width*portion,sy=r.y+r.height*portion;
 let dx=t.x+x*t.width/420+r.width*portion,dy=t.y+y*t.height/360+r.height*portion;
 if(touch){
   const client=await page.context().newCDPSession(page);
   const send=(type,x,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
   await send('touchStart',sx,sy);await send('touchMove',(sx+dx)/2,(sy+dy)/2);await send('touchMove',dx,dy);await send('touchEnd');
 }else{await page.mouse.move(sx,sy);await page.mouse.down();await page.mouse.move(dx,dy,{steps:6});await page.mouse.up()}
}
async function check(p,x,y,s){
 const q=(await get())?.pieces.find(q=>q.id===p);
 assert(q&&Math.abs(q.x-x)<=2&&Math.abs(q.y-y)<=2&&q.shelfId===s,JSON.stringify({q,x,y,s,notice:await msg()}));
}
try{
 await fresh();await open('app/load.json');assert.deepEqual(await get(),seed);
 await drag('P01','S1',20,206,false,.15);await check('P01',20,206,'S1');
 await drag('P01','S2',125,210);await check('P01',125,210,'S2');
 let previous=await get();
 for(const [id,s,x,y,reason] of [['P04','S2',150,180,/Overlaps/],['P02','S1',5,2,/clearance/],['P04','S2',-12,192,/Outside/]]){
   await drag(id,s,x,y);assert.match(await msg(),reason);assert.deepEqual(await get(),previous);
 }
 console.log('mouse and rejection ok');
 await fields('P01','S1',70,135);await check('P01',70,135,'S1');
 previous=await get();
 for(const [id,s,x,y,reason] of [['P01','S1',71,135,/Overlaps/],['P03','S1',211,150,/Outside/],['P03','S1',210,151,/Outside/],['P02','S1',0,0,/clearance/],['P01','S1','',0,/both/]]){
  await fields(id,s,x,y);assert.match(await msg(),reason);assert.deepEqual(await get(),previous)
 }
 await fields('P03','S1',210,150);await check('P03',210,150,'S1');
 await fields('P04','S2',330,270);await check('P04',330,270,'S2');
 previous=await get();console.log('coordinates, boundary and edge contact ok');
 const note='Clay\n "黃" <b> & salt\n\n   full  ';
 await page.click('[data-note=P03]');await page.fill('#note textarea',note);await page.click('[value=save]');await page.reload();
 assert.equal((await get()).pieces[2].note,note);await page.click('#undo');assert.deepEqual((await get()).pieces,previous.pieces);
 await fields('P04','S2',330,270);await page.reload();await page.click('#redo');
 assert.equal((await get()).pieces[2].note,note);
 const reader=await get();
 const [dl]=await Promise.all([page.waitForEvent('download'),page.click('#download')]);await dl.saveAs('checks/handoff.json');
 assert.deepEqual(JSON.parse(fs.readFileSync('checks/handoff.json')),reader);
 await fresh();await open('checks/handoff.json');assert.deepEqual(await get(),reader);await page.click('#undo');await page.reload();await page.click('#undo');
 await check('P04',175,30,'S2');await page.click('#redo');await page.click('#redo');
 assert.deepEqual(await get(),reader);console.log('multiline note, reload, undo/redo, download and reopen ok');
 await page.locator('[data-id=P01]').press('ArrowLeft');await check('P01',69,135,'S1');await page.keyboard.press('Control+z');assert.deepEqual((await get()).pieces,reader.pieces);
 await page.keyboard.press('Control+Shift+z');await check('P01',69,135,'S1');
 previous=await get();await open({...seed,pieces:[seed.pieces[0],{...seed.pieces[0],id:'test'}]});assert.deepEqual(await get(),previous);
 await open('app/index.html');assert.deepEqual(await get(),previous);
 await page.evaluate(()=>{window.originalWrite=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('test')}})
 await fields('P01','S1',0,0);assert.match(await msg(),/Could not save/);assert.deepEqual(await get(),previous);
 await page.click('#edit');await page.fill('#note textarea','retry');await page.click('[value=save]');assert(await page.isVisible('#note'));assert.deepEqual(await get(),previous);
 await page.evaluate(()=>Storage.prototype.setItem=window.originalWrite);await page.click('[value=save]');await page.click('#move');await check('P01',0,0,'S1');
 assert.equal((await get()).pieces[0].note,'retry');
 console.log('keyboard, rejected import and storage failure retry ok');
 await open({...seed,pieces:[]});await page.reload();assert(await page.isVisible('#empty'));assert.equal(await page.locator('.tile').count(),0);
 await page.screenshot({path:'checks/empty.png'});await open('app/load.json');assert.equal(await page.locator('.tile').count(),4);
 for(const w of [320,390]){
   await fresh(w,w===320?568:800,true);await drag('P01','S1',10,165,true,.2);await check('P01',10,165,'S1');
   await page.locator('[data-id=P03]').tap();assert.equal(await page.inputValue('#choice'),'P03');
   await page.evaluate(()=>{let r=document.querySelector('[data-shelf=S1]').getBoundingClientRect();scrollBy(0,r.bottom-240)});
   await drag('P01','S2',136,135,true);await check('P01',136,135,'S2');
   console.log('touch phone '+w+' selection and shelf change ok');
 }
 assert.deepEqual(errors,[]);console.log('ALL PASSED');
} catch(err){await page.screenshot({path:'checks/first-failure.png'});console.error(err);process.exitCode=1}finally{await b.close()}
})();
