const fs=require("node:fs"),assert=require("node:assert/strict");
require('./runner.cjs')(async(page)=>{
 const p=await page();const data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:v1')));
 await p.screenshot({path:'output/original.png'});
 const [opening]=await Promise.all([p.waitForEvent('filechooser'),p.click('#open')]);await opening.setFiles('input/session.json');await p.waitForFunction(()=>document.querySelector('#status').textContent.includes("Opened"));
 console.log("Open", (await data()).sessionId);
 await p.locator('audio').press('Space');await p.waitForFunction(()=>document.querySelector('audio').currentTime>0.1);await p.locator('audio').press('Space');
 console.log("Playback stopped at",await p.locator('audio').evaluate(a=>a.currentTime));
 await p.locator('article[data-id=R02] button').first().click(); console.log("Seek",await p.locator('audio').evaluate(a=>a.currentTime));
 await p.click('#add');await p.fill('#label','Extra');await p.click('[type=submit]');assert.equal((await data()).regions.at(-1).label,'Extra');
 await p.click('article[data-id=R06] button:nth-child(3)');assert.equal((await data()).regions.length,5);
 await p.click('#undo');assert.equal((await data()).regions.length,6);await p.click('#undo');console.log("Add / delete / undo x2", (await data()).regions.length);
 await p.click('article[data-id=R03] button:nth-child(2)');await p.fill('#note','Edited on the original version');await p.click('[type=submit]');
 const [saved]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);await saved.saveAs('output/original-save.json');const s=await data();assert.deepEqual(s,JSON.parse(fs.readFileSync("output/original-save.json"))); console.log("Edit and download",s.history);
 fs.writeFileSync('output/original-storage.json',JSON.stringify(await p.context().storageState()));
 for(const [w,h] of [[390,640],[320,480]]){const q=await page(w,h);await q.screenshot({path:'output/original-'+w+'.png'})}
},'input/product');
