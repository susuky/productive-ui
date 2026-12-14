const {run,log,assert,measure,path,fs}=require('./harness.cjs');
run(async({context,base})=>{
 const ctx=await context(320,480);
 const p=await ctx.newPage();const data=JSON.parse(fs.readFileSync('output/desktop.json','utf8'));
 const l=s=>p.locator(s),tap=s=>l(s).tap(),text=s=>l(s).innerText();
 await p.goto(base);await l('#db-name.ready').waitFor();
 await tap('#workspace');
 const pick=p.waitForEvent('filechooser');await tap('#open-workspace');await (await pick).setFiles(path.resolve('output/desktop.json'));
 await l('#mobile-title').filter({hasText:'Unrun'}).waitFor();
 assert.equal(await text('#editor'),data.queries[3].sql);assert.equal(await text('#result'),'');
 await tap('#switcher');assert.equal(await l('.draft').count(),4);await tap('[data-index="2"]');await tap('#execute');
 assert.match(await text('#result'),/912\s+已提交\s+01FF\s+11/);log('desktop JSON on phone, pending SQL stayed unrun:',await text('#result'));
 await measure(p,'handoff');
 await tap('#switcher');await tap('#new-query');await tap('#editor');
 const sql='SELECT count(*) AS bookings FROM bookings;';await p.keyboard.insertText(sql);await tap('#save-query');await p.keyboard.insertText('Phone follow-up');await tap('#submit-query');await tap('#execute');
 assert.equal(await text('#result td'),'17');log('new phone query',await text('#result'));
 await tap('#workspace');const download=p.waitForEvent('download');await tap('#export-workspace');const dl=await download;
 await dl.saveAs('output/continued.json');
 const continued=JSON.parse(fs.readFileSync('output/continued.json','utf8'));assert.equal(continued.current,4);assert.deepEqual(continued.queries.slice(0,4),data.queries);
 const fresh=await context();const d=await fresh.newPage();await d.goto(base+'index.html');await d.locator('#db-name.ready').waitFor();
 const file=d.waitForEvent('filechooser');await d.keyboard.press('Control+o');await(await file).setFiles(path.resolve('output/continued.json'));
 await d.locator('#query-title').filter({hasText:'Phone follow-up'}).waitFor();assert.equal(await d.locator('#editor').innerText(),sql);
 for(let i=0;i<32;i++){
  const tag=await d.evaluate(()=>document.activeElement.id);
  if(tag==='editor')break;
  await d.keyboard.press('Tab');
 }
 await d.keyboard.press('Control+Enter');assert.equal(await d.locator('#result td').innerText(),'17');
 log('back to desktop via original Ctrl+O and Ctrl+Enter',await d.locator('#drafts').innerText());
});
