const assert=require('assert/strict');
module.exports=async(browser,p,url,errors)=>{
 const network=[];
 p.on('request',r=>network.push(r.url()));
 await p.goto(url+'index.html');
 assert(network.every(path=>path.startsWith(url)));
 const click=s=>p.locator(s).click();
 const get=async()=>p.evaluate(()=>JSON.parse(localStorage.getItem(localStorage.key(0))));
 await click('[data-event=E100]');
 const before=await get();
 await click('[data-entry=E100-S004] .more');await click('#scratch');
 await click('[data-entry=E100-S014] .time');await p.fill('#time','010607');await click('#timeForm .primary');
 const changed=await get();
 for(const x of changed.entries.filter(r=>r.entry_id!=='E100-S004')){
   const old=before.entries.find(y=>x.entry_id===y.entry_id);
   assert.deepEqual([x.heat,x.lane],[old.heat,old.lane]);
 }
 await click('#reseed');await click('#confirm');
 const sorted=await get();
 const record=k=>sorted.entries.find(r=>r.entry_id===k);
 assert.equal(record('E100-S014').seed_time,'01:06.07');
 assert.deepEqual([record('E100-S014').heat,record('E100-S014').lane],[2,3]);
 assert.deepEqual([record('E100-S004').status,record('E100-S004').heat,record('E100-S004').prior_lane],['scratched',null,3]);
 assert.deepEqual(before.entries.filter(x=>x.event_id==='E50'),sorted.entries.filter(x=>x.event_id==='E50'));
 await p.goto(url);
 assert.deepEqual(sorted,await get());
 await p.evaluate(()=>{window.print=()=>document.body.dataset.printed='yes'});
 await click('#print');
 assert.equal(await p.locator('body').getAttribute('data-printed'),'yes');
 const print=await p.locator('#paper').textContent();
 assert.match(print,/01:06.07/);assert.match(print,/SCRATCH/);
 await p.keyboard.press('Control+z');
 assert.deepEqual((await get()).entries,changed.entries);
 assert.deepEqual(errors,[]);
 console.log('Local-only requests; path reopening; scratch followed by reseed; compact time input; active-event isolation; Print button and keyboard undo all passed');
};
