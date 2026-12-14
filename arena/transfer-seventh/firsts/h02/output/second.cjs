require('./helper.cjs')(async({pageFor,viewports,fs,assert})=>{
 async function open(page,file){
  await page.setInputFiles('#file',file);await page.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Opened'))
 }
 const p=await pageFor(viewports[2]);await open(p,'output/final-1440.json');
 const state=q=>q.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:v1')));
 await p.tap('#undo');await p.tap('article[data-id=R03] .action-pencil');await p.fill('#note','驗收 – second handoff');await p.tap('[type=submit]');
 const downloading=p.waitForEvent('download');await p.tap('#save');const d=await downloading;await d.saveAs('output/second.json');
 const a=await state(p);await p.close();const q=await pageFor(viewports[1]);await open(q,'output/second.json');const b=await state(q);
 assert.deepEqual(b.regions,a.regions);assert.deepEqual(b.history,a.history);assert.equal(b.regions[2].note,'驗收 – second handoff');
 await q.tap('#undo');assert.equal((await state(q)).regions[2].note,'Second bell — east gate.');
 await q.close();console.log('Desktop → 320 px → 390 px independent contexts, edited file and second undo passed')
})