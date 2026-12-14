const run=require('./runner.cjs');
run(async({open,devices,assert,sample,fs,origin,base})=>{
 const stored=JSON.parse(fs.readFileSync('output/starter.json'));
 const key='field-notes:v1';
 const read=p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const p=await open(devices[0],p=>p.addInitScript(({key,stored})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(stored))},{key,stored}));
 let steps=[];
 async function tab(target,back=false){
  for(let i=0;i<55;i++){
   if(await p.evaluate(sel=>document.activeElement.matches(sel),target)){steps.push(target);return}
   await p.keyboard.press(back?'Shift+Tab':'Tab')
  }
  throw new Error('Could not Tab to '+target+' after '+steps.join(' '));
 }
 const k=key=>p.keyboard.press(key);
 const click=async(s,b)=>{await tab(s,b);await k('Enter')};
 const type=async(s,v)=>{await tab(s);await k('Control+a');await p.keyboard.insertText(v)};
 assert.deepEqual(await read(p),stored);
 console.log('Loaded original local state',stored.history.map(h=>h.type));
 await click('#undo');
 assert.equal((await read(p)).regions[5].startMs,11100);
 await k('Control+Shift+z');assert.deepEqual((await read(p)).regions,stored.regions);
 await click('article[data-id=R03] .pick');
 await tab('#move');await k('Shift+ArrowRight');
 await tab('#trim-end');await k('ArrowRight');
 assert.deepEqual((await read(p)).regions[2],{...stored.regions[2],startMs:9210,endMs:10511});
 await k('Control+z');await k('Control+z');
 assert.deepEqual((await read(p)).regions,stored.regions);
 await click('article[data-id=R03] .edit');
 const label='Bell, "east"',note='East door, Zoë says "ring"\nClear tail — 門口';
 await type('#label',label);await type('#start','9287');await type('#end','10443');await type('#note',note);
 await p.reload();await p.waitForSelector('#editor[open]');
 assert.equal(await p.inputValue('#note'),note);assert.equal(await p.inputValue('#start'),'9287');
 await k('Escape');
 await click('article[data-id=R02] .pick');await tab('#find');await p.keyboard.insertText('bell');
 assert.equal(await p.locator('article').count(),2);
 await click('article[data-id=R03] .edit');assert.equal(await p.inputValue('#note'),note);
 await click('button[type=submit]');
 assert.ok(await p.evaluate(()=>document.activeElement.matches('article[data-id=R03] .edit')));
 const modified=await read(p);
 assert.deepEqual(modified.regions[2],{...stored.regions[2],label,startMs:9287,endMs:10443,note});
 assert.equal(modified.history.length,stored.history.length+1);
 console.log('Saved draft after reload, Escape, selection and search. Focus returned to edited row.');
 await click('article[data-id=R02] .edit');await type('#note','Pending north draft');await k('Escape');
 await click('article[data-id=R03] .pick');
 await p.goto(origin+'/elsewhere');await p.goBack();await p.waitForSelector('article.selected');
 assert.equal(await p.inputValue('#find'),'bell');assert.equal(await p.innerText('#active-id'),'R03');
 console.log('Back restored selection, filter and draft');
 await click('#preview');
 const sampleAudio=page=>page.locator('audio').evaluate(a=>({time:a.currentTime,paused:a.paused,duration:a.duration}));
 await p.waitForFunction(()=>!document.querySelector('audio').paused);
 const previewStart=await sampleAudio(p);
 await p.waitForFunction(()=>document.querySelector('audio').paused);
 const previewEnd=await sampleAudio(p);
 console.log('Preview',previewStart,previewEnd);
 assert.ok(previewStart.time>=9.287&&previewStart.time<9.6);assert.ok(Math.abs(previewEnd.time-10.443)<.005);
 await click('#play',true);
 await p.waitForFunction(()=>document.querySelector('audio').currentTime>10.63);await k('Enter');
 const played=await sampleAudio(p);console.log('Full playback continued and paused',played);
 assert.ok(played.paused);
 await click('article[data-id=R02] .seek');
 assert.equal((await sampleAudio(p)).time,4.2);
 await click('[data-id=R03].marker');await p.screenshot({path:'output/filtered.png'});
 const download=async (page,selector,path)=>{
  const save=page.waitForEvent('download');
  if(page===p)await click(selector,true);else {await page.tap('#files');await page.tap(selector)}
  await(await save).saveAs(path);
 };
 await download(p,'#save','output/transfer.json');
 await download(p,'#csv','output/regions.csv');
 const data=JSON.parse(fs.readFileSync('output/transfer.json'));
 assert.deepEqual(data,await read(p));
 assert.deepEqual(data.workspace.drafts.R02,{note:'Pending north draft'});
 assert.deepEqual(data.regions,stored.regions.map(r=>r.id==='R03'?modified.regions[2]:r));
 assert.deepEqual(data.recording,stored.recording);
 console.log('Desktop keyboard route',steps);
 const receive=async(index,path)=>{
  let q=await open(devices[index]);assert.equal(await read(q),null);
  const chooser=q.waitForEvent('filechooser');await q.tap('#files');await q.tap('#open');await(await chooser).setFiles(path);
  await q.waitForFunction(()=>document.querySelector('#status').innerText.startsWith('Opened'));
  assert.deepEqual(await read(q),JSON.parse(fs.readFileSync(path)));
  console.log('Clean import',index,(await read(q)).workspace.selectedId,await q.inputValue('#find'),await sampleAudio(q));
  return q
 };
 let q=await receive(1,'output/transfer.json');
 assert.equal(await q.innerText('#active-id'),'R03');
 await q.tap('#undo');assert.deepEqual((await read(q)).regions,stored.regions);
 await q.tap('article[data-id=R02] .edit');assert.equal(await q.inputValue('#note'),'Pending north draft');
 await q.fill('#end','6077');await q.tap('button[type=submit]');
 let next=await read(q);assert.deepEqual(next.regions[1],{...stored.regions[1],note:'Pending north draft',endMs:6077});
 await download(q,'#save','output/continued.json');
 let t=await receive(2,'output/continued.json');
 await t.tap('#undo');assert.deepEqual((await read(t)).regions,stored.regions);
 await t.fill('#find','');await t.tap('#add');await t.fill('#label','Arrivals');await t.fill('#start','13333');await t.fill('#end','14567');await t.tap('button[type=submit]');
 let added=await read(t);
 assert.equal(added.regions.at(-1).id,'R07');
 await t.tap('article[data-id=R07] .remove');assert.deepEqual((await read(t)).regions,stored.regions);
 await t.tap('#undo');assert.deepEqual((await read(t)).regions,added.regions);
 await t.tap('#undo');assert.deepEqual((await read(t)).regions,stored.regions);
 console.log('PASS transfer, undo, continue edit, second transfer, add overlapping region, delete, undo delete, undo add')
})
