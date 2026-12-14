require('./support.cjs')(async ({visit,download,assert,fs})=>{
 const p=await visit(320,480),tap=id=>p.tap('#'+id);
 const zh=JSON.parse(await fs.readFile('input/inputs/catalogs/zh-Hant.json','utf8'));
 const text=id=>p.locator('#'+id).textContent();
 await tap('review');
 for(const e of zh.entries.filter(e=>e.status!=='approved')){
   assert.equal(await text('key'),e.key);
   if(!e.target){
     e.target=({'guide.intro':'港邊的三件展品','tour.done':'導覽結束','card.title':'冬日明信片'})[e.key];
     await tap('target');await p.fill('#target',e.target);
   }
   e.status='approved';
   await tap('approve');
 }
 assert.equal(await text('count'),'20 of 20 approved');assert(await p.isVisible('#finished'));
 await tap('undo');assert.equal(await text('key'),'bell.caption');await tap('redo');assert(await p.isVisible('#finished'));
 const all=await download(p,'#continue','tap');
 assert.deepEqual(all.data.strings,Object.fromEntries(zh.entries.map(e=>[e.key,e.target])));
 await tap('back');await tap('reset');assert.equal(await p.locator('#rows li').count(),20);
 await p.tap('#rows li:nth-child(11) button');assert.equal(await text('key'),'visit.hint');
 await tap('target');await p.fill('#target','未完成的修改');await tap('back');
 await tap('more');const [fc]=await Promise.all([p.waitForEvent('filechooser'),tap('open')]);
 p.once('dialog',async d=>{console.log('Import dialog',d.message());await d.dismiss()});
 await fc.setFiles('site/catalogs/fr.json');
 await p.waitForSelector('#rows [aria-current=true]');
 await tap('review');assert.equal(await p.inputValue('#target'),'未完成的修改');
 await tap('cancel');assert.equal(await p.inputValue('#target'),zh.entries[10].target);
 console.log('Passed 8 consecutive touch approvals in source order, completion, undo/redo, 20 translated strings, all view, entry 11, canceled import and restored pending text');
});
