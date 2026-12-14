require('./harness.cjs')(async(visit,assert,fs)=>{
 let file='output/exported.json';
 for (const [w,h] of [[320,480],[390,640]]) {
  const p=await visit(w,h),tap=selector=>p.locator(selector).tap();
  const get=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:v1')));
  const input=JSON.parse(fs.readFileSync(file));
  const chooser=p.waitForEvent('filechooser');await tap('#open');await(await chooser).setFiles(file);
  await p.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Opened'));
  assert.deepEqual(await get(),input);
  await tap('#undo');
  const after=await get(),undone=input.history.at(-1);
  assert.deepEqual(after.regions.find(r=>r.id===undone.id),undone.before);
  console.log('Opened',file,'on',w,'and undid last edit',undone.id);
  const field=async(sel,value)=>{await tap(sel);await p.keyboard.press('Control+a');await p.keyboard.insertText(value)};
  await tap('#edit');
  await field('#start','19850');await field('#end','20000');
  await field('#note','Changed at '+w+' px, "quoted".\nA new line.');
  await tap('button[type=submit]');
  const edited=await get();assert.equal(edited.regions[2].endMs,20000);
  const viewport=await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]);
  console.log('Edited up to 20s: viewport',viewport);
  assert.deepEqual(viewport,[w,h,w]);
  await p.screenshot({path:'output/'+w+'-edge.png'});
  await field('#find','Wind');assert.equal(await p.locator('article').count(),1);
  const d=p.waitForEvent('download');await tap('#save');file='output/'+w+'-transfer.json';await(await d).saveAs(file);
  assert.deepEqual(JSON.parse(fs.readFileSync(file)),edited);
  console.log('Full JSON while searching for Wind includes all regions and history.');
  await tap('article .delete');assert.equal((await get()).regions.length,4);
  await p.reload();await p.waitForSelector('.empty');await tap('#undo');assert.deepEqual(await get(),edited);
  console.log('Delete with search active, reload and undo restored data');
  await p.context().close();
 }
});
