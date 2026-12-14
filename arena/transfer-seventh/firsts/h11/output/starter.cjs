require('./harness.cjs')(async(visit,assert,fs)=>{
 const p=await visit();
 const press=key=>p.keyboard.press(key), storage=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:v1')));
 async function tabTo(sel){
  for(let i=0;i<70;i++){
   if(await p.evaluate(s=>document.activeElement.matches(s),sel))return;
   await press('Tab')
  }
  throw new Error('No focus on '+sel)
 }
 async function enter(sel){await tabTo(sel);await press('Enter')}
 await p.screenshot({path:'output/starter.png'});
 const chooser=p.waitForEvent('filechooser');await enter('#open');await(await chooser).setFiles('input/session.json');await p.waitForSelector('#status:text("Opened")');
 console.log('Opened', (await storage()).sessionId);
 await tabTo('#recording');await press('Space');await p.waitForTimeout(300);
 const t=await p.locator('audio').evaluate(a=>a.currentTime);console.log('play',t);assert(t>0);await press('Space');
 await enter('[data-id=R02] button:first-child');assert.equal(await p.locator('audio').evaluate(a=>a.currentTime),4.2);console.log('Seek R02');
 await enter('[data-id=R02] button:nth-child(2)');await tabTo('#note');await press('Control+End');await p.keyboard.type(' Updated.');await enter('[type=submit]');assert((await storage()).regions[1].note.endsWith('Updated.'));console.log('Edited R02');
 await enter('#add');await p.keyboard.type('Test');await enter('[type=submit]');assert.equal((await storage()).regions.length,6);console.log('Added R06');
 await enter('[data-id=R06] button:last-child');assert.equal((await storage()).regions.length,5);console.log('Deleted R06');
 await enter('#undo');assert.equal((await storage()).regions.length,6);console.log('Undo delete R06');
 const d=p.waitForEvent('download');await enter('#save');await(await d).saveAs('output/starter-edited.json');
 assert.deepEqual(JSON.parse(fs.readFileSync('output/starter-edited.json')),(await storage()));console.log('Saved full session and history');
});
