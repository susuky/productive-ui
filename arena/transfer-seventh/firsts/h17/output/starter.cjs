require('./browser.cjs')(async ({page,assert,fileDownload,sample,state,screen})=>{
 const p=await page();await screen(p,'starter');
 await p.locator('#file').setInputFiles('input/session.json');await p.getByText('Opened session.json').waitFor();
 assert.deepEqual(await state(p),sample);console.log('Opened sample');
 await p.locator('audio').focus();await p.keyboard.press('Space');await p.waitForFunction(()=>document.querySelector('audio').currentTime>.1);await p.keyboard.press('Space');
 console.log('Played and paused audio at',await p.locator('audio').evaluate(a=>a.currentTime));
 const button=(id,name)=>p.locator('[data-id="'+id+'"]').getByRole('button',{name});
 await button('R02','Seek').click();assert.equal(await p.locator('audio').evaluate(a=>a.currentTime),4.2);console.log('Seek R02');
 await p.locator('#add').click();await p.locator('#label').fill('Listen');await p.locator('#note').fill('New draft');
 await p.getByText('Save region').click();assert.equal((await state(p)).regions.length,6);
 await button('R06','Edit').click();await p.locator('#end').fill('5100');await p.getByText('Save region').click();assert.equal((await state(p)).regions.at(-1).endMs,5100);
 await button('R06','Delete').click();assert.equal((await state(p)).regions.length,5);
 await p.locator('#undo').click();assert.equal((await state(p)).regions.at(-1).endMs,5100);console.log('Add edit delete undo R06');
 await p.locator('#find').fill('north');assert.equal(await p.locator('article').count(),1);
 let saved=JSON.parse(await fileDownload(p,'#save','starter-save.json'));assert.deepEqual(saved,await state(p));console.log('Saved full JSON while filtered, including history',saved.history.map(h=>h.type));
});
