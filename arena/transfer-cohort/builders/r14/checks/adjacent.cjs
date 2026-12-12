const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch();
 try{
 const url='file://'+process.cwd()+'/app/index.html';
 const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true});
 p.setDefaultTimeout(3500);
 await p.goto(url);
 const before=JSON.parse(fs.readFileSync('checks/original-load.json'));
 await p.evaluate(data=>localStorage.setItem('ceramic-shelves-v1',JSON.stringify(data)),before);
 async function state(){return p.evaluate(()=>JSON.parse(localStorage.getItem('ceramic-shelves-v1')))}
 await p.reload();await p.locator('.tile[data-piece=P01]').tap();await p.tap('.jump:visible');
 await p.focus('#shelf');await p.keyboard.press('ArrowDown');
 await p.fill('#x','300');await p.fill('#y','240');
 await p.evaluate(()=>{const old=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error()};window.retry=()=>Storage.prototype.setItem=old;});
 await p.tap('#move');assert.match(await p.locator('#move-error').innerText(),/save/);assert.deepEqual(await state(),before);
 await p.evaluate(()=>retry());await p.tap('#move');
 let load=await state();assert.deepEqual(load.pieces[0],{...before.pieces[0],x:300,y:240,shelfId:'S2'});assert.deepEqual(load.pieces.slice(1),before.pieces.slice(1));
 await p.screenshot({path:'checks/moved-edge.png'});
 const dest=await p.locator('.tile[data-piece=P01]').boundingBox();
 assert(dest.y>0 && dest.y+dest.height<568);
 await p.reload();await p.tap('#undo');assert.deepEqual((await state()).pieces,before.pieces);
 console.log('legacy saved work, keyboard shelf choice, browser position save failure/retry, 320px corner, reload and exact undo passed');
 await p.locator('.tile[data-piece=P02]').tap();await p.tap('.jump:visible');await p.selectOption('#shelf','S1');await p.fill('#x','300');await p.fill('#y','5');await p.tap('#move');
 assert.match(await p.locator('#move-error').innerText(),/230.*160/);assert.deepEqual((await state()).pieces,before.pieces);
 console.log('exact clearance rejection passed');
 await p.setViewportSize({width:1366,height:768});await p.reload();
 await p.click('#edit-note');await p.fill('textarea','do not save');await p.click('[value=cancel]');assert.deepEqual((await state()).pieces,before.pieces);
 const changed=await state();
 await p.setInputFiles('#import',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('not json')});
 await p.waitForFunction(()=>document.getElementById('file-error').textContent);
 assert.deepEqual(await state(),changed);
 console.log('cancel note and malformed JSON preserved original and history');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
