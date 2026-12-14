const touch=require('./touch.cjs');
const suff=process.argv[2]||'extra';
const session=p=>p.evaluate(()=>JSON.parse(localStorage['field-notes:v1']||'null'));
require('./harness.cjs')(async(client,base,a,fs)=>{
 const save=(p,name)=>p.screenshot({path:'output/'+suff+'-'+name+'.png'});
 const original=JSON.parse(fs.readFileSync('input/session.json'));
 const source=JSON.parse(fs.readFileSync('output/v3-all.json'));
 async function check(name,fn){
  try{await fn();console.log('PASS',name)}catch(e){process.exitCode=1;console.error('FAIL',name,e)}
 }
 for(const [w,h] of [[320,480],[390,640]])await check('handoff to phone '+w,async()=>{
  const p=await client(w,h);
  const tap=s=>p.locator(s).tap(),type=async(sel,text)=>{await tap(sel);await p.keyboard.press('Control+a');await p.keyboard.type(text)};
  await save(p,w+'-original');
  const choose=p.waitForEvent('filechooser');await tap('#open');await (await choose).setFiles('output/v3-all.json');
  await p.waitForFunction(()=>document.querySelector('#find').value==='bell');
  a.deepEqual(await session(p),source);await save(p,w+'-received');
  await tap('#undo');a.equal((await session(p)).regions[2].startMs,9301);
  await tap('#redo');a.deepEqual((await session(p)).regions,source.regions);
  await tap('article[data-id=R02] .edit');
  a.equal(await p.locator('#label').inputValue(),'Northern bell');
  await type('#end','6300');
  await tap('[type=submit]');
  const changed=await session(p);
  a.equal(changed.regions[1].endMs,6300);
  a.equal(changed.regions[1].label,'Northern bell');
  await type('#find','Checked by Zoë');
  console.log('matches',w,await p.locator('article:visible').allTextContents());
  a.equal(await p.locator('article:visible').count(),1);
  await tap('article[data-id=R05] .record');
  await tap('#details');await type('#note','Gust');await p.reload();await p.waitForSelector('#editor[open]');
  a.equal(await p.locator('#note').inputValue(),'Gust');
  await tap('#close');
  await tap('#details');a.equal(await p.locator('#note').inputValue(),'Gust');
  await tap('#cancel');a.equal((await session(p)).regions[4].note,source.regions[4].note);
  await tap('#add');await type('#label','New interval');await tap('#close');
  await tap('#add');a.equal(await p.locator('#label').inputValue(),'New interval');
  await tap('[type=submit]');a.equal((await session(p)).regions.length,6);
  await tap('#undo');a.deepEqual((await session(p)).regions,changed.regions);
  await save(p,w+'-after');
  await p.close();
 });
 await check('touch limits, invalid endpoints, cancellation and undo',async()=>{
  const p=await client(320,480);
  await p.locator('.marker[data-id=R03] .body-handle').tap();
  const drag=(s,dx,c=false)=>touch(p,'.chosen .'+s,dx,0,c);
  await drag('start',60);
  a.deepEqual((await session(p)).regions,original.regions);
  a.equal((await session(p)).history.length,0);
  await drag('body-handle',-150);const v=await session(p);
  a.deepEqual(v.regions[2],{...original.regions[2],startMs:0,endMs:1300});
  await drag('end',100,true);a.deepEqual(await session(p),v);
  await drag('body-handle',267);const u=await session(p);
  a.deepEqual(u.regions[2],{...original.regions[2],startMs:18700,endMs:20000});
  await save(p,'clamped');await p.waitForTimeout(550);await p.evaluate(()=>{window.taps=[];for(let t of ['pointerdown','pointerup','pointercancel','click'])document.addEventListener(t,e=>taps.push([t,e.target.id,e.target.tagName,e.clientX,e.clientY]),true)});await p.locator('#undo').tap();await p.waitForTimeout(250);console.log('Undo events',await p.evaluate(()=>taps));a.deepEqual((await session(p)).regions,v.regions);
  await p.locator('#undo').tap();a.deepEqual((await session(p)).regions,original.regions);
  await p.close();
 });
 await check('draft and failed writes',async()=>{
  const p=await client();await p.locator('article[data-id=R03] .edit').click();
  await p.locator('#note').press('Control+a');await p.keyboard.type('A draft');
  await p.evaluate(()=>{window.setOriginal=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('full')}});
  await p.locator('[type=submit]').click();
  a.equal(await p.locator('#editor').isVisible(),true);
  a.deepEqual((await session(p)).regions,original.regions);
  await save(p,'storage');await p.evaluate(()=>Storage.prototype.setItem=window.setOriginal);
  await p.locator('[type=submit]').click();await p.reload();await p.waitForSelector('article');
  const value=await session(p);a.equal(value.history.length,1);a.equal(value.regions[2].note,'A draft');
  const chooser=p.waitForEvent('filechooser');await p.locator('#open').click();
  await (await chooser).setFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{"recording":{}}')});await p.waitForSelector('#status.problem');
  a.deepEqual(await session(p),value);
  await p.close();
 });
})
