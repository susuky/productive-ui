require('./env.cjs')(async({open,fs,assert})=>{
 const p=await open(), click=id=>p.click('#'+id),state=async()=>p.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:v1')));
 await p.waitForSelector('article');await p.screenshot({path:'output/starter.png'});
 const file=p.waitForEvent('filechooser');await click('open');await (await file).setFiles('input/session.json');await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('Opened'));
 assert.deepEqual(await state(),JSON.parse(fs.readFileSync('input/session.json')));console.log('Actual open');
 const mb=await p.locator('audio').boundingBox();await p.mouse.click(mb.x+27,mb.y+mb.height/2);await p.waitForFunction(()=>document.querySelector('audio').currentTime>0.1);await p.mouse.click(mb.x+27,mb.y+mb.height/2);
 console.log('Native playback',await p.locator('audio').evaluate(a=>[a.paused,a.currentTime]));
 const action=(id,btn)=>p.locator('article[data-id="'+id+'"]').getByRole('button',{name:btn}).click();
 await action('R03','Seek');console.log('Seek',await p.locator('audio').evaluate(a=>a.currentTime));await click('add');await p.fill('#label','Starter cue');await p.click('button[type=submit]');assert.equal((await state()).regions.length,6);
 await action('R06','Delete');assert.equal((await state()).regions.length,5);await click('undo');assert.equal((await state()).regions[5].label,'Starter cue');
 await action('R02','Edit');await p.fill('#note','North gate near stall 14');await p.fill('#start','4350');await p.click('button[type=submit]');
 await p.fill('#find','Bell');assert.equal(await p.locator('article').count(),2);
 const dl=p.waitForEvent('download');await click('save');await(await dl).saveAs('output/legacy.json');assert.deepEqual(JSON.parse(fs.readFileSync('output/legacy.json')),await state());console.log('Add, Delete, Undo, edit, filter, Save session', (await state()).history);
});
