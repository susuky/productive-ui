const stamp=process.argv[2]||'run';
require('./env.cjs')(async({open,fs,assert})=>{
 const initial=JSON.parse(fs.readFileSync('input/session.json')),legacy=JSON.parse(fs.readFileSync('output/legacy.json'));
 const state=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:v1')));
 const action=(p,s,t)=>t?p.tap(s):p.click(s);
 const wait=p=>p.waitForSelector('.region');
 const capture=(p,name)=>p.screenshot({path:'output/'+stamp+'-'+name+'.png'});
 const field=(p,selector)=>p.locator(selector).inputValue();
 const download=async(p,b,file,t=false)=>{
  if(t)await p.tap('#menu');const d=p.waitForEvent('download');await action(p,b,t);const f=await d;
  await f.saveAs('output/'+stamp+'-'+file);console.log('Downloaded',f.suggestedFilename());return 'output/'+stamp+'-'+file
 };
 const importFile=async(p,path,t=false)=>{
  if(t)await p.tap('#menu');const promise=p.waitForEvent('filechooser');
  await action(p,'#open',t);await (await promise).setFiles(path);
  await p.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Opened'));
 };
 const select=(p,id,t=false)=>action(p,'article[data-id="'+id+'"] .choose',t);
 const move=async(p,part,dx,t,cancel=false)=>{
  const selector='.region.active .'+part,box=await p.locator(selector).boundingBox(),track=await p.locator('#track').boundingBox();
  const x=box.x+box.width/2,y=box.y+box.height/2;
  const before=await state(p);const id=before.workspace.selectedId,r=before.regions.find(r=>r.id===id);
  const scroll=await p.evaluate(()=>scrollY);
  if(t){
   const client=await p.context().newCDPSession(p);const touch=async(type,x,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y,id:1,radiusX:4,radiusY:4}]});
   await touch('touchStart',x,y);
   for(let n=1;n<=9;n++)await touch('touchMove',x+dx*n/9,y+Math.sin(n)*2);
   await touch(cancel?'touchCancel':'touchEnd');await client.detach();
  } else {
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y,{steps:10});if(cancel)await p.keyboard.press('Escape');await p.mouse.up()
  }
  const after=await state(p),next=after.regions.find(r=>r.id===id);
  const ms=cancel?0:Math.round(dx*20000/track.width),expected={...r};
  if(part==='move'){const d=Math.max(-r.startMs,Math.min(20000-r.endMs,ms));expected.startMs+=d;expected.endMs+=d}
  if(part==='start')expected.startMs=Math.max(0,r.startMs+ms);
  if(part==='end')expected.endMs=Math.min(20000,r.endMs+ms);
  if(expected.startMs>=expected.endMs)Object.assign(expected,r);
  console.log(t?'Touch':'Mouse',id,part,dx,'px',cancel?'cancel':'release',track.width,'expected',expected.startMs,expected.endMs,'actual',next.startMs,next.endMs,'scroll',scroll,await p.evaluate(()=>scrollY));
  assert.deepEqual(expected,next);assert.equal(after.history.length,before.history.length+Number(expected.startMs!==r.startMs||expected.endMs!==r.endMs));
  assert.deepEqual(before.regions.filter(r=>r.id!==id),after.regions.filter(r=>r.id!==id));
  assert.equal(scroll,await p.evaluate(()=>scrollY));
 };
 const tabTo=async(p,selector,max=50)=>{
  for(let n=0;n<max;n++){
   if(await p.evaluate(s=>document.activeElement.matches(s),selector)){console.log('Tab reached',selector,'after',n);return}
   await p.keyboard.press('Tab')
  }throw new Error('Keyboard cannot reach '+selector)
 };
 const audio=p=>p.locator('audio').evaluate(a=>({time:a.currentTime,paused:a.paused}));
 const playback=async(p,t=false)=>{
  const st=await state(p),r=st.regions.find(r=>r.id===st.workspace.selectedId);
  await action(p,'#preview',t);await p.waitForFunction(()=>!document.querySelector('audio').paused);const a=await audio(p);
  await p.waitForFunction(()=>document.querySelector('audio').paused,null,{timeout:8000});const b=await audio(p);
  console.log('Preview',r.id,r.startMs,r.endMs,a,b);
  assert(Math.abs(a.time-r.startMs/1000)<.2);assert(Math.abs(b.time-r.endMs/1000)<.003);
  await action(p,'#play',t);await p.waitForFunction(n=>document.querySelector('audio').currentTime>n+.15,b.time);await action(p,'#play',t);
  console.log('Full playback resumed past region',await audio(p));assert.equal((await audio(p)).paused,true);
  await action(p,'#seek',t);assert(Math.abs((await audio(p)).time-r.startMs/1000)<.002);
 };
 const test=async(name,fn)=>{try{await fn();console.log('PASS',name)}catch(error){console.error('FAIL',name,error);process.exitCode=1}};
 await test('legacy+keyboard',async()=>{
  const p=await open(1440,900,legacy);await wait(p);assert.deepEqual(legacy,await state(p));
  console.log('Initial focus',await p.evaluate(()=>document.activeElement.id||document.activeElement.tagName));
  await tabTo(p,'#undo');await p.keyboard.press('Enter');assert.deepEqual((await state(p)).regions[1],initial.regions[1]);
  await p.keyboard.press('Control+Shift+z');assert.deepEqual((await state(p)).regions,legacy.regions);
  await p.reload();await wait(p);await tabTo(p,'.region[data-id="R03"] .move');await p.keyboard.press('Enter');
  await p.keyboard.press('Shift+ArrowRight');assert.equal((await state(p)).regions[2].startMs,9300);
  await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.dataset.action),'start');
  await p.keyboard.press('Alt+ArrowLeft');await p.keyboard.press('Tab');await p.keyboard.press('ArrowRight');
  assert.deepEqual((await state(p)).regions[2],{...legacy.regions[2],startMs:9299,endMs:10610});
  await tabTo(p,'#label');await p.keyboard.press('Tab');await p.keyboard.press('Control+a');await p.keyboard.type('9242');await p.keyboard.press('Enter');
  assert.equal((await state(p)).regions[2].startMs,9242);await p.reload();await wait(p);await tabTo(p,'#undo');await p.keyboard.press('Enter');assert.equal((await state(p)).regions[2].startMs,9299);
  await p.context().close()
 });
 for(const [w,h] of [[390,640],[320,480]])await test('touch '+w,async()=>{
  const p=await open(w,h);await wait(p);
  await p.tap('.region[data-id=R03] .move');assert.equal((await state(p)).workspace.selectedId,'R03');
  await move(p,'move',31,true);await move(p,'start',-25,true);await move(p,'end',19,true);await move(p,'move',-38,true,true);
  await move(p,'start',90,true);
  await capture(p,w+'-touch');
  await p.tap('#edit');await p.fill('#note','Pending café, "東"\n'+w);await p.tap('#close');await select(p,'R02',true);await p.reload();await wait(p);
  await select(p,'R03',true);await p.tap('#edit');assert.equal(await field(p,'#note'),'Pending café, "東"\n'+w);
  await p.fill('#start','9201');await p.fill('#end','10129');await p.tap('button[type=submit]');await p.reload();await wait(p);assert.equal((await state(p)).regions[2].startMs,9201);
  await playback(p,true);
  await p.tap('#add');await p.fill('#label','Field cue');await p.tap('button[type=submit]');assert.equal((await state(p)).regions.length,6);
  await p.tap('#edit');await p.tap('#delete');assert.equal((await state(p)).regions.length,5);
  await p.tap('#undo');assert.equal((await state(p)).regions.length,6);
  await p.fill('#find','north');const path=await download(p,'#save',w+'-touch.json',true);
  const saved=await state(p);assert.deepEqual(JSON.parse(fs.readFileSync(path)),saved);
  const q=await open();await wait(q);await importFile(q,path);assert.deepEqual(await state(q),saved);
  await q.click('#undo');assert.equal((await state(q)).regions.length,5);await q.context().close();await p.context().close()
 });
 await test('Desktop corrections and phone handoff',async()=>{
  const p=await open();await wait(p);await importFile(p,'input/session.json');
  await select(p,'R03');await move(p,'move',-265,false);await move(p,'start',-14,false);await move(p,'end',19,false);await move(p,'move',50,false,true);
  await playback(p);
  const saved=await state(p);
  for (const [s,e] of [[1000,1000],[3000,2000],[-1,4000],[1200,20001],[2.5,1045]]){
   await p.fill('#start',String(s));await p.fill('#end',String(e));await p.click('button[type=submit]');assert(await p.innerText('#error'));assert.deepEqual((await state(p)).regions,saved.regions);
  }
  await p.fill('#start','4509');await p.fill('#end','5904');await p.fill('#note','Near, "east"\nSecond bell — 東');await p.click('button[type=submit]');
  await select(p,'R02');await p.fill('#note','North work in progress');await p.fill('#find','east');await select(p,'R03');
  await p.reload();await wait(p);assert.equal(await field(p,'#find'),'east');assert.equal((await state(p)).workspace.selectedId,'R03');
  assert.equal(await p.locator('article').count(),1);const json=await download(p,'#save','transfer.json');await download(p,'#csv','regions.csv');
  const sent=await state(p);assert.deepEqual(sent,JSON.parse(fs.readFileSync(json)));assert.equal(sent.regions.length,5);
  const q=await open(320,480);await wait(q);assert.equal(await state(q),null);await importFile(q,json,true);assert.deepEqual(await state(q),sent);
  await capture(q,'reopened');await q.tap('#undo');assert.deepEqual((await state(q)).regions,saved.regions);await q.tap('#redo');assert.deepEqual((await state(q)).regions,sent.regions);
  await q.fill('#find','north');await q.tap('article[data-id=R02] .row-edit');assert.equal(await field(q,'#note'),'North work in progress');
  await q.fill('#start','4072');await q.tap('button[type=submit]');const back=await download(q,'#save','return.json',true);
  const u=await open();await wait(u);await importFile(u,back);assert.deepEqual(await state(u),await state(q));await u.click('#undo');assert.deepEqual((await state(u)).regions,sent.regions);
  await u.context().close();await q.context().close();await p.context().close()
 });
})
