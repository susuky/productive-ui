const {chromium} = require('playwright');
const {strict:assert} = require('node:assert');
const fs=require('node:fs'),path=require('node:path');
const source=JSON.parse(fs.readFileSync('app/load.json'));
const url='file://'+path.resolve('app/index.html');
const errors=[];
async function open(b,width=1366,touch=false) {
  const page=await b.newPage({viewport:{width,height:touch?844:880},isMobile:touch,hasTouch:touch});
  page.setDefaultTimeout(3000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  return page;
}
async function state(page) {
  return page.evaluate(()=>JSON.parse(localStorage.getItem('ceramic-shelves-v1'))||window.LOAD_INITIAL);
}
async function readPiece(page,id='P01'){
  return (await state(page)).pieces.find(p=>p.id===id);
}
async function apply(page,s,x,y) {
  await page.selectOption('#dest',s);
  await page.fill('#x',String(x));
  await page.fill('#y',String(y));
  await page.press('#y','Enter');
}
async function importLoad(page, data) {
  const picked=page.waitForEvent('filechooser');
  await page.click('#open');
  await (await picked).setFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(typeof data==='string'?data:JSON.stringify(data))});
  await page.waitForFunction(()=>document.querySelector('#import').value === '');
}
async function boardPoint(page,s,x,y) {
  const b=await page.locator('[data-shelf="'+s+'"]').boundingBox();
  return [b.x+x*b.width/420,b.y+y*b.height/360];
}
async function drag(page,from,to,cancel=false) {
  const start=await boardPoint(page,...from),stop=await boardPoint(page,...to);
  await page.mouse.move(...start);
  await page.mouse.down();
  await page.mouse.move(...stop,{steps:9});
  assert.equal(await page.locator('.ghost').count(),1);
  if (cancel) await page.keyboard.press('Escape');
  await page.mouse.up();
  assert.equal(await page.locator('.ghost').count(),0);
}
(async()=>{
const b=await chromium.launch();
try {
 const p=await open(b);
 assert.deepEqual(await state(p),source);
 assert.equal(await p.locator('.foot').count(),4);
 for (const width of [1440,1366,1080,1024,961,960,860,781,768,660,412,390,375,360,320]) {
   await p.setViewportSize({width,height:880});
   const sizes=await p.evaluate(()=>[document.documentElement.scrollWidth,...[...document.querySelectorAll('.mat')].map(el=>el.getBoundingClientRect().right)]);
   assert(sizes.every(x=>x<=width),JSON.stringify({width,sizes}));
   if ([1366,390,320].includes(width)) await p.screenshot({path:'screen'+width+'.png',fullPage:true});
 }
 await p.setViewportSize({width:1366,height:880});
 console.log('PASS original load + 15 viewport widths');
 await drag(p,['S1',50,40],['S1',85,72]);
 let item=await readPiece(p);
 assert(Math.abs(item.x-55)<=1 && Math.abs(item.y-52)<=1,JSON.stringify(item));
 const stable=await state(p);
 await drag(p,['S1',85,72],['S1',200,130]);
 assert.match(await p.textContent('.shelf:first-of-type .feedback'), /P03/);
 assert.deepEqual(await state(p),stable);
 await drag(p,['S1',85,72],['S1',2,50]);
 assert.match(await p.textContent('.shelf:first-of-type .feedback'), /Outside/);
 assert.deepEqual(await state(p),stable);
 await drag(p,['S1',85,72],['S2',210,220],true);
 assert.deepEqual(await state(p),stable);
 await drag(p,['S2',70,60],['S1',320,50]);
 assert.match(await p.textContent('.shelf:first-of-type .feedback'), /clearance/);
 assert.deepEqual(await state(p),stable);
 await drag(p,['S1',85,72],['S2',210,220]);
 item=await readPiece(p);
 assert.equal(item.shelfId,'S2');
 assert(Math.abs(item.x-180)<=1 && Math.abs(item.y-200)<=1);
 console.log('PASS offset drag, overlap, bounds, Escape, height, cross-shelf drag');
 await p.reload();
 await p.click('#undo');
 assert.deepEqual((await state(p)).pieces,stable.pieces);
 await p.keyboard.press('Control+Shift+z');
 assert.deepEqual(await readPiece(p),item);
 await p.keyboard.press('Control+z');
 assert.deepEqual((await state(p)).pieces,stable.pieces);
 await apply(p,'S1',70,135);
 assert.equal((await readPiece(p)).x,70);
 assert(await p.isDisabled('#redo'));
 const edge=await state(p);
 for (const [s,x,y,message] of [['S1',71,135,/overlaps/],['S1',-1,5,/Outside/],['S1',301,0,/Outside/],['S1',0,241,/Outside/],['S1','',20,/Enter/],['S2',15,10,/overlaps/]]) {
   await apply(p,s,x,y);
   assert.match(await p.textContent('#error'),message);
   assert.deepEqual(await state(p),edge);
 }
 await apply(p,'S2',300,240);
 assert.equal((await readPiece(p)).x,300);
 await p.locator('.foot.chosen').press('ArrowLeft');
 assert.equal((await readPiece(p)).x,299);
 await p.keyboard.press('Shift+ArrowUp');
 assert.equal((await readPiece(p)).y,230);
 await p.selectOption('#pick','P02');
 await apply(p,'S1',0,0);
 assert.match(await p.textContent('#error'),/230.*160/);
 await p.selectOption('#pick','P01');
 await apply(p,'S1',10.5,15.25);
 assert.equal((await readPiece(p)).y,15.25);
 console.log('PASS form validation, edge contact, arrow nudges, fractional coordinates, undo/redo after reload');
 await p.click('[data-note="P03"]');
 assert.equal(await p.inputValue('textarea'),source.pieces[2].note);
 const note='Glaze & clay "ferns"\n<test>';
 await p.fill('textarea',note);
 await p.click('[value="save"]');
 await p.reload();
 assert.equal((await readPiece(p,'P03')).note,note);
 await p.click('[data-note="P03"]');
 await p.fill('textarea','discard');
 await p.click('[value="cancel"]');
 assert.equal((await readPiece(p,'P03')).note,note);
 const download=p.waitForEvent('download');
 await p.click('#download');
 const json=JSON.parse(fs.readFileSync(await (await download).path(),'utf8'));
 assert.deepEqual(json,await state(p));
 const fresh=await open(b);
 await importLoad(fresh,json);
 await fresh.waitForFunction(()=>!document.querySelector('#undo').disabled);
 assert.deepEqual(await state(fresh),json);
 await fresh.click('#undo');
 assert.equal((await readPiece(fresh,'P03')).note,source.pieces[2].note);
 await fresh.click('#undo');
 assert.equal((await readPiece(fresh)).x,299);
 await fresh.click('#redo');
 assert.equal((await readPiece(fresh)).x,10.5);
 const prior=await state(fresh);
 await importLoad(fresh,'{bad');
 await fresh.waitForSelector('#file-error:not(:empty)');
 assert.deepEqual(await state(fresh),prior);
 await importLoad(fresh,{...source,pieces:[]});
 await fresh.waitForSelector('#empty:visible');
 assert.equal(await fresh.locator('.foot').count(),0);
 await importLoad(fresh,source);
 await fresh.waitForSelector('.foot');
 assert.deepEqual(await state(fresh),source);
 console.log('PASS note save/cancel, real download, new device import, undo note and move, malformed import, empty load and reopen');
 for (const width of [390,320]) {
   const phone=await open(b,width,true);
   const session=await phone.context().newCDPSession(phone);
   async function touch(type,[x,y]) {
     await session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
   }
   await phone.evaluate(()=>scrollTo(0,100));
   const start=await boardPoint(phone,'S1',65,70),stop=await boardPoint(phone,'S2',225,215);
   await touch('touchStart',start);
   for(let i=1;i<=8;i++) await touch('touchMove',[start[0]+(stop[0]-start[0])*i/8,start[1]+(stop[1]-start[1])*i/8]);
   await touch('touchEnd',stop);
   const moved=await readPiece(phone);
   assert.equal(moved.shelfId,'S2',JSON.stringify(moved));
   assert(Math.abs(moved.x-180)<2 && Math.abs(moved.y-165)<2);
   const spot=await boardPoint(phone,'S1',80,90);
   await phone.touchscreen.tap(...spot);
   const placed=await readPiece(phone);
   assert.equal(placed.shelfId,'S1');
   assert(Math.abs(placed.x-20)<2 && Math.abs(placed.y-30)<2);
   await phone.reload();
   await phone.click('#undo');
   assert.deepEqual(await readPiece(phone),moved);
   console.log('PASS real touch drag, tap, undo at',width);
 }
 assert.deepEqual(errors,[]);
 console.log('PASS no uncaught browser errors');
} finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
