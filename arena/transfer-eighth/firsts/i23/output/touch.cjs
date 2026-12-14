const {host,get,shot,assert,sample,fs}=require('./host.cjs');
const run=process.argv[2]||'touch';
host(async open=>{
 for(const [w,h] of [[320,480],[390,640]]){
 const p=await open(w,h),loc=s=>p.locator(s),tap=async(s,options)=>loc(s).tap(options),type=s=>p.keyboard.type(s);
 const edit=async(s,text)=>{await tap(s);await p.keyboard.press('Control+a');await p.keyboard.insertText(text)};
 const edge=async (s,side='right')=>{
  const b=await loc(s).boundingBox();await tap(s,{position:{x:side==='right'?Math.floor(b.width)-4:4,y:Math.floor(b.height/2)}})
 };
 const item=id=>'.choice:has-text("'+id+'")';
 const note='修補，Peña\nReturn case "A"';
 const fresh=async (who,tool)=>{
  await edge('#newLoan');await edit('#find',who);await tap(item(who));
  await edit('#find',tool);await edge(item(tool));await tap('#review')
 };
 try{
  await edge('#newLoan');await edit('#find','Jamie');
  assert.equal(await loc('.choice').count(),2);await edge(item('M-001'),'left');
  await edit('#find','T-001');assert.ok(await loc(item('T-001')).isDisabled());
  await edit('#find','drill');await edge(item('T-002'));await edge(item('T-003'),'left');
  await edge(item('T-004'));await edge('#review');
  await edit('#note',note);await edge('#member');await edit('#find','M-007');await edge(item('M-007'));
  assert.equal(await loc('#note').inputValue(),note);
  await edge('#basket .item:nth-child(3) button');
  assert.equal(await loc('#basket .item').count(),2);
  await tap('label:has(#note)',{position:{x:13,y:8}});
  assert.ok(await loc('#note').evaluate(e=>e===document.activeElement));
  await edge('#submitLoan');
  const checkout=await get(p);assert.equal(checkout.loans[0].memberId,'M-007');
  assert.equal(checkout.loans[0].note,note);assert.deepEqual(checkout.loans[0].items.map(i=>i.assetId),['T-002','T-003']);
  assert.deepEqual(checkout.loans.slice(1),sample.loans);
  await edge('[data-return="T-003"]','left');
  const partial=await get(p);assert.equal(partial.loans[0].items[1].returnedOn,sample.asOf);
  assert.equal(partial.loans[0].items[0].returnedOn,null);
  await p.reload();await edge('#undo');assert.deepEqual(await get(p),checkout);
  await tap('[data-return="T-003"]');await tap('[data-return="T-002"]');
  await loc('#status').selectOption('returned');assert.equal(await loc('tbody tr').count(),3);
  await edge('#undo');assert.deepEqual(await get(p),partial);
  await loc('#status').selectOption('partial');assert.equal(await loc('tbody tr').count(),2);
  await edit('#search','M-007');assert.equal(await loc('tbody tr').count(),2);
  await edit('#search','T-003');assert.equal(await loc('tbody tr').count(),1);
  await fresh('M-001','T-003');assert.equal(await loc('#note').inputValue(),'');
  await edge('#submitLoan');assert.equal((await get(p)).loans[0].items[0].assetId,'T-003');
  await edge('#undo');assert.deepEqual(await get(p),partial);
  await tap('#filesButton');
  const [d]=await Promise.all([p.waitForEvent('download'),tap('#exportWork')]);
  const f='output/touch-'+w+'.json';await d.saveAs(f);assert.deepEqual(JSON.parse(fs.readFileSync(f)),partial);
  const clean=await open(w,h);await clean.locator('#filesButton').tap();
  const [c]=await Promise.all([clean.waitForEvent('filechooser'),clean.locator('#importWork').tap()]);
  await c.setFiles(f);await clean.waitForSelector('#files',{state:'hidden'});await clean.reload();
  await clean.locator('#undo').tap();assert.deepEqual(await get(clean),checkout);
  console.log(w,'touch OK: duplicate names, unavailable, edge taps, member change, remove, label, checkout, partial, complete, Undo, filters, single, transfer and Undo');
  await clean.context().close();
 }catch(e){await shot(p,run+'-failure-'+w);throw e}
 await p.context().close();
 }
});
