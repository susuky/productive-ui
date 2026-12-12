const {chromium} = require('playwright');
const {pathToFileURL} = require('url');
const path = require('path');
const fs = require('fs');
const assert = require('assert/strict');
const url=pathToFileURL(path.resolve('app/index.html')).href;
const seed=JSON.parse(fs.readFileSync('app/load.json'));
const errors=[];
const saved = page => page.evaluate(()=>JSON.parse(localStorage.getItem('ceramic-shelves-v1')));
const piece = async(page,id)=> (await saved(page))?.pieces.find(p=>p.id===id) || seed.pieces.find(p=>p.id===id);
async function check(page,id,shelf,x,y,tolerance=0){
 const p=await piece(page,id);
 console.log(id,p.shelfId,p.x,p.y);
 assert.equal(p.shelfId,shelf);
 assert(Math.abs(x-p.x)<=tolerance&&Math.abs(y-p.y)<=tolerance,'expected '+[x,y].join(',')+' got '+[p.x,p.y]);
}
async function form(page,id,shelf,x,y){
 await page.selectOption('#selected',id);
 await page.selectOption('#shelf',shelf);
 await page.fill('#x',String(x));
 await page.fill('#y',String(y));
 await page.press('#y','Enter');
}
async function importData(page,load) {
 await page.setInputFiles('#import',{name:'load.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(load))});
 await page.waitForFunction(()=>!document.querySelector('#import').value);
}
async function move(page,id,shelf,x,y,{touch,hotspot=0.5,cancel=false}={}){
 const p=await piece(page,id);
 const from=await page.locator('.foot[data-piece="'+id+'"]').boundingBox();
 const to=await page.locator('.board[data-shelf="'+shelf+'"]').boundingBox();
 const a={x:from.x+from.width*hotspot,y:from.y+from.height*hotspot};
 const b={x:to.x+to.width/420*(x+p.width*hotspot),y:to.y+to.height/360*(y+p.depth*hotspot)};
 if(touch){
  const finger=(type,point)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
  await finger('touchStart',a);
  await finger('touchMove',{x:(a.x+b.x)/2,y:(a.y+b.y)/2});
  await finger('touchMove',b);
  await finger(cancel?'touchCancel':'touchEnd');
 } else {
  await page.mouse.move(a.x,a.y);
  await page.mouse.down();
  await page.mouse.move(b.x,b.y,{steps:8});
  assert.equal(await page.locator('.ghost').count(),1);
  if(cancel)await page.keyboard.press('Escape');
  await page.mouse.up();
 }
}
(async()=>{
 const browser=await chromium.launch({headless:true});
 async function fresh(options={}){
  const page=await browser.newPage({viewport:{width:1366,height:900},...options});
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(2600);
  await page.goto(url);
  return page;
 }
 const page=await fresh();
 await move(page,'P01','S1',60,190,{hotspot:.25});
 await check(page,'P01','S1',60,190,1);
 await move(page,'P01','S2',220,145);
 await check(page,'P01','S2',220,145,1);
 const before=await saved(page);
 await move(page,'P02','S1',50,150);
 assert.match(await page.innerText('.board[data-shelf="S1"] .readout'),/230.*160/);
 assert.deepEqual(await saved(page),before);
 await move(page,'P01','S2',120,5);
 assert.match(await page.innerText('.readout'),/Overlaps P04/);
 await move(page,'P01','S2',315,50);
 assert.match(await page.innerText('.readout'),/Outside/);
 await move(page,'P01','S1',10,10,{cancel:true});
 assert.deepEqual(await saved(page),before);
 console.log('pointer fit, cross shelf, height, overlap, bounds, cancellation passed');
 await form(page,'P01','S1',70,135);
 await check(page,'P01','S1',70,135);
 const edge=await saved(page);
 for(const [id,s,x,y,pattern] of [['P01','S1',71,135,/Overlaps/],['P01','S1',-1,15,/Outside/],['P01','S1',42,241,/Outside/],['P02','S1',25,20,/clearance/],['P01','S1','',12,/Enter both/]]){
  await form(page,id,s,x,y);
  assert.match(await page.innerText('#feedback'),pattern);
  assert.deepEqual(await saved(page),edge);
 }
 await form(page,'P04','S2',330,270);
 await check(page,'P04','S2',330,270);
 await page.reload();
 await page.click('#undo');
 await check(page,'P04','S2',175,30);
 await page.reload();
 await page.click('#redo');
 await check(page,'P04','S2',330,270);
 await page.locator('.foot[data-piece="P04"]').focus();
 await page.keyboard.press('ArrowLeft');
 await page.keyboard.press('Shift+ArrowUp');
 await check(page,'P04','S2',329,260);
 console.log('edge contact, coordinate validation, undo after reload, redo, arrow keys passed');
 const note='Line 1 "Morrow" & cups\n<glaze> 櫻粉';
 await page.click('[data-note=P03]');
 await page.fill('textarea',note);
 await page.click('#note [value=save]');
 await page.reload();
 assert.equal((await piece(page,'P03')).note,note);
 await page.click('[data-note=P03]');
 await page.fill('textarea','cancelled');
 await page.click('#note [value=cancel]');
 assert.equal((await piece(page,'P03')).note,note);
 const result=page.waitForEvent('download');
 await page.click('#download');
 const file=await result;
 const exported=JSON.parse(fs.readFileSync(await file.path()));
 assert.deepEqual(exported,await saved(page));
 assert.deepEqual(exported.shelves,seed.shelves);
 assert.equal(exported.notes,seed.notes);
 const second=await fresh();
 await importData(second,exported);
 assert.deepEqual(await saved(second),exported);
 await second.click('#undo');
 assert.equal((await piece(second,'P03')).note,seed.pieces[2].note);
 await second.click('#undo');
 await check(second,'P04','S2',329,270);
 await form(second,'P01','S2',175.5,20.5);
 await check(second,'P01','S2',175.5,20.5);
 assert(await second.isDisabled('#redo'));
 console.log('note save and cancel, JSON transfer to fresh browser context, undo, fractional positions, edit after undo passed');
 await importData(second,{...seed,pieces:[]});
 assert.equal(await second.locator('.empty-board').count(),2);
 assert(await second.isHidden('#position'));
 await second.reload();
 assert(await second.isHidden('#position'));
 await importData(second,seed);
 assert(await second.isVisible('#position'));
 assert.deepEqual((await saved(second)).pieces,seed.pieces);
 await importData(second,{...seed,pieces:[{...seed.pieces[1],shelfId:'S1'}]});
 assert.match(await second.innerText('#notice'),/clearance/);
 assert.deepEqual((await saved(second)).pieces,seed.pieces);
 console.log('empty load, original JSON, reject invalid import passed');
 for (const width of [390,320]){
  const mobile=await fresh({viewport:{width,height:844},hasTouch:true,isMobile:true});
  const touch=await mobile.context().newCDPSession(mobile);
  assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await mobile.evaluate(()=>window.scrollTo(0,200));
  await move(mobile,'P01','S1',40,195,{touch});
  await check(mobile,'P01','S1',40,195,2);
  await move(mobile,'P01','S2',115,145,{touch});
  await check(mobile,'P01','S2',115,145,2);
  await move(mobile,'P02','S1',30,120,{touch});
  await check(mobile,'P02','S2',25,20);
  assert.match(await mobile.innerText('.readout'),/clearance/);
  await mobile.screenshot({path:'checks/'+width+'-invalid.png',fullPage:true});
  await form(mobile,'P03','S1',210,150);
  await check(mobile,'P03','S1',210,150);
  assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  console.log(width,'touch, cross-shelf, invalid clearance, precision form passed');
 }
 assert.deepEqual(errors,[]);
 console.log('PASS. No uncaught page errors.');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
