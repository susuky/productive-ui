require('./helper.cjs')(async({pageFor,viewports,fs,assert,base})=>{
 const legacy=JSON.parse(fs.readFileSync('output/starter-session.json'));
 const p=await pageFor(viewports[0],'input/product/');
 await p.evaluate(v=>localStorage.setItem('field-notes:v1',JSON.stringify(v)),legacy);
 await p.goto(base+'site/');await p.waitForSelector('article[data-id=R06]');
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:v1')));
 assert.deepEqual((await read()).history,legacy.history);
 await p.keyboard.press('Control+z');assert.equal((await read()).regions[5].note,'');await p.reload();await p.waitForSelector('article');
 await p.keyboard.press('Control+Shift+z');assert.deepEqual((await read()).regions,legacy.regions);console.log('restored starter history, undo, reload and redo ok');
 await p.focus('article[data-id=R03] .row-select');await p.keyboard.press('Enter');await p.focus('.move');await p.keyboard.press('Shift+ArrowRight');await p.keyboard.press('Tab');await p.keyboard.press('ArrowRight');await p.keyboard.press('Tab');await p.keyboard.press('ArrowLeft');
 const n=await read();assert.equal(n.regions[2].startMs,9301);assert.equal(n.regions[2].endMs,10599);await p.screenshot({path:'output/keyboard.png'});console.log('keyboard R03 9301–10599');
 await p.click('#details');await p.fill('#note','Failure retry');await p.evaluate(()=>{window.old=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('Quota')}});await p.click('[type=submit]');assert(await p.locator('#error').isVisible());assert.deepEqual((await read()).regions,n.regions);assert.equal(await p.inputValue('#note'),'Failure retry');
 await p.evaluate(()=>Storage.prototype.setItem=window.old);await p.click('[type=submit]');await p.reload();await p.waitForSelector('article');assert.equal((await read()).regions[2].note,'Failure retry');console.log('failed save, retry, reload OK');
 await p.click('#details');await p.click('[type=submit]');await p.click('#undo');assert.deepEqual((await read()).regions,n.regions);console.log('unchanged save preserves undo');
 await p.click('#add');await p.fill('#label','Pending field');await p.fill('#note','Draft text');await p.reload();await p.waitForSelector('article');await p.click('#add');assert.equal(await p.inputValue('#note'),'Draft text');await p.click('#discard');
 await p.click('article[data-id=R05] .row-select');await p.focus('.move');await p.keyboard.press('End');assert.equal((await read()).regions[4].endMs,20000);await p.focus('.handle.start');await p.keyboard.press('End');assert.equal((await read()).regions[4].startMs,19999);
 await p.setViewportSize({width:320,height:480});await p.waitForTimeout(120);await p.screenshot({path:'output/edge.png'});console.log('new draft cold restore, discard, recording edge 19999–20000 OK');
 await p.close()
})