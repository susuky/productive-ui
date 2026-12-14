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

 const p=await open(320,480);await wait(p);p.on('console',e=>console.log(e.text()));
 await p.evaluate(()=>['pointerdown','pointerup','click','pointercancel','focusin','blur','touchend'].forEach(type=>document.addEventListener(type,e=>console.log(type,e.target.id||e.target.className,e.pointerId,e.clientX,e.clientY),true)));
 await p.tap('#edit');await p.tap('#close');await p.tap('.region[data-id=R03] .move');await move(p,'move',31,true);await move(p,'start',-25,true);await move(p,'end',19,true);await move(p,'move',-38,true,true);await move(p,'start',90,true);
 await capture(p,'debug');console.log('After touch',await p.locator('#edit').boundingBox());await p.tap('#edit');await p.waitForTimeout(250);console.log('Modal',await p.locator('#editor').isVisible(),(await state(p)).workspace);await capture(p,'debug2');
 if(!await p.isVisible('#editor'))await p.tap('#edit')
})
