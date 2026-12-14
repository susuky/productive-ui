require('./helper.cjs')(async({pageFor,viewports,assert,fs})=>{
 const p=await pageFor(viewports[0],'input/product/');
 await p.screenshot({path:'output/starter.png'});
 const choose=p.waitForEvent('filechooser');await p.click('#open');await (await choose).setFiles('input/session.json');await p.waitForSelector('text=Opened session.json');
 const audio=p.locator('audio');await audio.focus();await p.keyboard.press('Space');await p.waitForFunction(()=>document.querySelector('audio').currentTime>0);await p.keyboard.press('Space');console.log('played',await audio.evaluate(a=>[a.paused,a.currentTime]));
 const action=async(id,name)=>p.locator('article[data-id="'+id+'"]').getByRole('button',{name}).click();
 await action('R03','Seek');assert.equal(await audio.evaluate(a=>a.currentTime),9.2);
 await p.click('#add');await p.fill('#label','Test field');await p.click('[type=submit]');await action('R06','Edit');await p.fill('#note','Testing');await p.click('[type=submit]');
 await action('R06','Delete');await p.click('#undo');await p.fill('#find','testing');assert.equal(await p.locator('article').count(),1);
 const saving=p.waitForEvent('download');await p.click('#save');const d=await saving;await d.saveAs('output/starter-session.json');
 const data=JSON.parse(fs.readFileSync('output/starter-session.json'));assert.equal(data.regions[5].note,'Testing');assert.deepEqual(data.history.map(e=>e.type),['add','edit']);console.log('Starter open, seek, add, edit, delete, undo, filter, save OK',data.regions.length,data.history.length);
 await p.close();
})