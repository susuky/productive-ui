require('./runtime.cjs')(async({start,fs,assert})=>{
 const p=await start(),log=(...x)=>console.log(...x);
 const data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("field-notes:v1")));
 await p.screenshot({path:'output/original.png'});
 await p.setInputFiles('#file','input/session.json');await p.getByRole('status').filter({hasText:'Opened'}).waitFor();log('Opened session', (await data()).sessionId);
 const recording=p.locator('audio');await recording.focus();await p.keyboard.press('Space');await p.waitForFunction(()=>document.querySelector('audio').currentTime>.15); await p.keyboard.press('Space');log('Played and paused',await recording.evaluate(e=>[e.currentTime,e.paused]));
 const row=id=>p.locator('article[data-id="'+id+'"]');
 await row('R02').getByText('Seek').click();assert.equal(await recording.evaluate(e=>e.currentTime),4.2);log('Seek R02');
 await p.click('#add');await p.fill('#label','New sound');await p.click('[type=submit]');assert.equal((await data()).regions.at(-1).label,'New sound');log('Added R06');
 await row('R06').getByText('Delete').click();assert.equal((await data()).regions.length,5);log('Deleted R06');await p.click('#undo');await p.click('#undo');assert.equal((await data()).history.length,0);log('Undid delete and add');
 await row('R03').getByText('Edit').click();await p.fill('#note','Edited before upgrade');await p.click('[type=submit]');await p.fill('#find','Bell');assert.equal(await p.locator('article').count(),2);log('Edited R03 and filtered to Bell');
 const [f]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);await f.saveAs('output/legacy.json');
 assert.deepEqual(JSON.parse(fs.readFileSync('output/legacy.json')),await data());log('Downloaded full session with R03 history', (await data()).history.length)
})
