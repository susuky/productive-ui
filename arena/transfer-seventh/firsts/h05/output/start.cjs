require('./harness.cjs')(async(client,base,a,fs)=>{
 const p=await client(1440,900,'site/');
 const tab=async sel=>{for(let i=0;i<60;i++){if(await p.evaluate(s=>document.activeElement.matches(s),sel))return;await p.keyboard.press('Tab')}throw Error('Cannot tab to '+sel)};
 const act=async sel=>{await tab(sel);await p.keyboard.press('Enter')};
 const session=()=>p.evaluate(()=>JSON.parse(localStorage['field-notes:v1']));
 await p.screenshot({path:'output/original.png'});
 const file=p.waitForEvent('filechooser'); await act('#open');await (await file).setFiles('input/session.json');await p.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Opened'));console.log('Open', (await session()).sessionId);
 await tab('audio');await p.keyboard.press('Space');await p.waitForFunction(()=>document.querySelector('audio').currentTime>0.15);await p.keyboard.press('Space');console.log('Play+pause',await p.locator('audio').evaluate(el=>[el.paused,el.currentTime]));
 await act('[data-id=R03] button:first-child');console.log('Seek',await p.locator('audio').evaluate(el=>el.currentTime));
 await act('#add');await p.keyboard.type('Trade');await p.keyboard.press('Enter');console.log('Add',(await session()).regions.at(-1));
 await act('[data-id=R06] button:nth-child(2)');await tab('#note');await p.keyboard.type('Original notes.');await act('[type=submit]');console.log('Edit',(await session()).regions.at(-1));
 await act('[data-id=R06] button:last-child');a.equal((await session()).regions.length,5);
 await act('#undo');a.equal((await session()).regions.length,6);console.log('Deleted + undo', (await session()).history);
 let d=p.waitForEvent('download');await act('#save');await (await d).saveAs('output/starter-download.json');a.deepEqual(JSON.parse(fs.readFileSync('output/starter-download.json')),await session());
 await p.context().storageState({path:'output/previous.json'});console.log('Download ok');
})
