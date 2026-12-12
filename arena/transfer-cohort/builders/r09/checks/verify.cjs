const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {pathToFileURL} = require('node:url');
const entry = pathToFileURL(process.cwd()+'/app/index.html').href;
const seed = JSON.parse(fs.readFileSync('app/load.json','utf8'));
let browser;
const err = [];
function watch(page) {
  page.on('pageerror', e => err.push(e.message));
  page.setDefaultTimeout(3200);
  return page;
}
async function stored(page) {
  return page.evaluate(()=>JSON.parse(localStorage.getItem('ceramic-shelves-v1')));
}
async function piece(page,id) {return (await stored(page)).pieces.find(p=>p.id===id)}
async function where(page,id,shelf,x,y) {
  const p=await piece(page,id);
  assert.deepEqual([p.shelfId,p.x,p.y],[shelf,x,y]);
}
async function form(page, shelf, x, y) {
  await page.selectOption('#shelf',shelf);
  await page.fill('#x',String(x));
  await page.fill('#y',String(y));
  await page.locator('#y').press('Enter');
}
async function drag(page,id,target,x,y,touch=false) {
  const tile = await page.locator('.tile[data-piece="'+id+'"]').boundingBox();
  const board = await page.locator('.board[data-shelf="'+target+'"]').boundingBox();
  const from = {x:Math.round(tile.x+tile.width/2),y:Math.round(tile.y+tile.height/2)};
  const to = {x:Math.round(board.x+board.width*x/420+from.x-tile.x),y:Math.round(board.y+board.height*y/360+from.y-tile.y)};
  if (touch) {
    const cdp = await page.context().newCDPSession(page);
    const send=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[pt]:[]});
    await send('touchStart',from);
    await send('touchMove',{x:(from.x+to.x)/2,y:(from.y+to.y)/2});
    await send('touchMove',to);
    await send('touchEnd');
    await cdp.detach();
  } else {
    await page.mouse.move(from.x,from.y);
    await page.mouse.down();
    await page.mouse.move(to.x,to.y,{steps:12});
    await page.mouse.up();
  }
}
async function open(page,load) {
  await page.setInputFiles('#import',{name:'load.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(load))});
  await page.waitForTimeout(50);
}
(async()=>{
  browser = await chromium.launch({headless:true});
  const page = watch(await browser.newPage({viewport:{width:1440,height:900}}));
  await page.goto(entry);
  const old = {...seed, pieces:seed.pieces.map(p=>p.id==='P01'? {...p,note:'Saved kiln 🏺\nLine 2'}:p)};
  await page.evaluate(s=>localStorage.setItem('ceramic-shelves-v1',JSON.stringify(s)),old);
  await page.reload();
  assert.equal(await page.textContent('#selected-note'),old.pieces[0].note);
  assert.equal(await page.locator('.tile').count(),4);
  console.log('PASS v1 local data and all four pieces');
  await form(page,'S1',70,135);
  await where(page,'P01','S1',70,135);
  const baseline=await stored(page);
  for(const [x,y,reason] of [[71,135,/overlaps P03/],[-1,10,/Outside/],[301,0,/Outside/],[20,241,/Outside/],['',20,/both X and Y/]]) {
    await form(page,'S1',x,y);
    assert.match(await page.textContent('#position-error'),reason);
    assert.deepEqual(await stored(page),baseline);
  }
  await form(page,'S1',300,0);
  await where(page,'P01','S1',300,0);
  await form(page,'S2',300,240);
  await where(page,'P01','S2',300,240);
  await page.reload();
  await page.click('#undo');
  await where(page,'P01','S1',300,0);
  await page.keyboard.press('Control+z');
  await where(page,'P01','S1',70,135);
  await page.click('#undo');
  assert.deepEqual((await stored(page)).pieces,old.pieces);
  console.log('PASS exact edge contact, bounds, collision, missing coordinates, cross-shelf form, reload undo');
  await page.locator('.tile[data-piece="P02"]').press('Enter');
  await form(page,'S1',150,10);
  assert.match(await page.textContent('#position-error'),/230.*160/);
  await where(page,'P02','S2',25,20);
  await page.locator('.tile[data-piece="P04"]').press('ArrowRight');
  await page.keyboard.press('Shift+ArrowDown');
  await where(page,'P04','S2',176,40);
  await page.click('#undo');await page.click('#undo');
  console.log('PASS keyboard selection, 1 and 10 mm nudges, shelf height rejection');
  await drag(page,'P01','S1',40,170);
  await where(page,'P01','S1',40,170);
  const frozen=await stored(page);
  await drag(page,'P01','S1',200,175);
  assert.match(await page.locator('.feedback').first().textContent(),/overlaps P03/);
  assert.deepEqual(await stored(page),frozen);
  await page.screenshot({path:'checks/collision.png'});
  await drag(page,'P02','S1',150,15);
  assert.match(await page.locator('.feedback').first().textContent(),/230.*160/);
  assert.deepEqual(await stored(page),frozen);
  await drag(page,'P01','S1',350,0);
  assert.match(await page.locator('.feedback').first().textContent(),/Outside/);
  assert.deepEqual(await stored(page),frozen);
  const tile=await page.locator('.tile[data-piece="P01"]').boundingBox();
  await page.mouse.move(tile.x+14,tile.y+15);
  await page.mouse.down();
  await page.mouse.move(tile.x+49,tile.y+72,{steps:3});
  assert.equal(await page.locator('.ghost').count(),1);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  assert.equal(await page.locator('.ghost').count(),0);
  assert.deepEqual(await stored(page),frozen);
  console.log('PASS pointer boundary rejection and Escape cancellation preserve arrangement and history');
  await drag(page,'P01','S2',250,185);
  await where(page,'P01','S2',250,185);
  console.log('PASS pointer move, invalid overlap, invalid height, transfer');
  const customNote='Glaze "A" and B\n<keep marks> 🏺';
  await page.click('[data-note="P03"]');
  await page.fill('textarea',customNote);
  await page.click('[value="save"]');
  await page.reload();
  assert.equal((await piece(page,'P03')).note,customNote);
  await page.click('[data-note="P03"]');
  await page.fill('textarea','ignored');
  await page.click('[value="cancel"]');
  assert.equal((await piece(page,'P03')).note,customNote);
  const downloadEvent=page.waitForEvent('download');
  await page.click('#download');
  const dl=await downloadEvent;
  await dl.saveAs('checks/handoff.json');
  const saved=await stored(page);
  assert.deepEqual(JSON.parse(fs.readFileSync('checks/handoff.json','utf8')),saved);
  const remote=watch(await browser.newPage());
  await remote.goto(entry);
  await remote.setInputFiles('#import','checks/handoff.json');
  await remote.waitForSelector('.board[data-shelf="S2"] [data-piece="P01"]');
  assert.deepEqual(await stored(remote),saved);
  await remote.reload();
  await remote.click('#undo');
  assert.equal((await piece(remote,'P03')).note,old.pieces[2].note);
  await remote.click('#undo');
  await where(remote,'P01','S1',40,170);
  await form(remote,'S2',265.5,120.5);
  await where(remote,'P01','S2',265.5,120.5);
  console.log('PASS note edit, cancel, reload, real download, fresh browser context import, undo note and transfer, decimal move');
  const beforeBadImport=await stored(remote);
  await open(remote,{...seed,pieces:[{...seed.pieces[0],x:388}]});
  assert.deepEqual(await stored(remote),beforeBadImport);
  await open(remote,{...seed,pieces:[]});
  await remote.reload();
  assert.equal(await remote.locator('.board').count(),2);
  assert.equal(await remote.locator('.tile').count(),0);
  assert.equal(await remote.locator('#editor').isVisible(),false);
  await remote.screenshot({path:'checks/empty.png'});
  await open(remote,seed);
  assert.deepEqual(await stored(remote),seed);
  console.log('PASS invalid import preserved saved data, empty load reload and reopen');
  for(const [width,height] of [[390,844],[320,700]]) {
    const mobile=watch(await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1}));
    await mobile.goto(entry);
    assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    for(const board of await mobile.locator('.board').all()) {
      const r=await board.boundingBox();
      assert.ok(r.x>=0&&r.x+r.width<=width);
      assert.ok(Math.abs(r.width/r.height-420/360)<.003);
    }
    await mobile.evaluate(()=>window.scrollBy(0,170));
    const board = mobile.locator('.board').last();
    const originalBounds = await board.boundingBox();
    const originalState = await stored(mobile);
    await drag(mobile,'P01','S2',180,45,true);
    const error = mobile.locator('.feedback').last();
    assert.match(await error.textContent(),/overlaps P04/);
    assert.deepEqual(await board.boundingBox(),originalBounds);
    assert.deepEqual(await stored(mobile),originalState);
    const rect=await error.boundingBox();
    assert.ok(rect.y>=0 && rect.y+rect.height<height);
    await mobile.screenshot({path:'checks/touch-error-'+width+'.png'});
    console.log('PASS '+width+'px touch collision feedback in viewport, fixed shelf geometry, no write');
    await drag(mobile,'P01','S2',250,145,true);
    const t=await piece(mobile,'P01');
    assert.ok(t.shelfId==='S2'&&Math.abs(t.x-250)<=1&&Math.abs(t.y-145)<=1,JSON.stringify(t));
    await mobile.reload();
    await mobile.locator('#undo').tap();
    await where(mobile,'P01','S1',20,20);
    await mobile.locator('.tile[data-piece="P04"]').tap();
    await form(mobile,'S1',0,180);
    await where(mobile,'P04','S1',0,180);
    await mobile.locator('[data-note="P04"]').tap();
    await mobile.fill('textarea','Phone note');
    await mobile.locator('[value="save"]').tap();
    assert.equal((await piece(mobile,'P04')).note,'Phone note');
    console.log('PASS '+width+'px full shelf aspect, no horizontal overflow, touch transfer, undo, select, position and edit note');
  }
  assert.deepEqual(err,[]);
  console.log('PASS no uncaught page errors');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>browser?.close());

