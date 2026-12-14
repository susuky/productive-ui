require('./runtime.cjs')(async({start,assert,fs})=>{
 for(const [w,h] of [[390,640],[320,480]]){
  const p=await start(w,h),cdp=await p.context().newCDPSession(p),k='field-notes:v1';
  const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
  const read=async(id='R03')=>(await state()).regions.find(r=>r.id===id);
  const row=id=>'article[data-id="'+id+'"]',clip=id=>'.clip[data-id="'+id+'"]';
  const log=(...args)=>console.log(w,...args);
  const tap=s=>p.locator(s).tap();
  const point=async s=>{
   const rect=await p.locator(s).boundingBox();
   assert.ok(rect,s);return {x:Math.round(rect.x+rect.width/2),y:Math.round(rect.y+rect.height/2)}
  };
  const swipe=async(s,dx,custom=false)=>{
   const {x,y}=await point(s);
   const send=(type,d)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'||type==='touchCancel'?[]:[{x:x+d,y,id:3,radiusX:4,radiusY:4}]});
   log('gesture',s,x,y,dx);
   await send('touchStart',0);
   for(let i=1;i<=6;i++){await send('touchMove',Math.round(dx*i/6));await p.waitForTimeout(18)}
   await send(custom?'touchCancel':'touchEnd',dx);await p.waitForTimeout(65)
  };
  await tap(row('R02')+' .row .name');assert.equal((await state()).workspace.selectedId,'R02');
  await tap(clip('R03')+' span');assert.equal((await state()).workspace.selectedId,'R03');
  const original=await state(),records=[];
  for(const [sel,dx,mode] of [[clip('R03'),19,'move'],['#trim-start',-13,'start'],['#trim-end',16,'end']]){
   const before=await read(),hist=(await state()).history.length;await swipe(sel,dx);
   const after=await read();records.push({before,after});
   log(mode,before.startMs,before.endMs,'=>',after.startMs,after.endMs);
   assert.equal((await state()).history.length,hist+1,mode+' committed exactly once');
   if(mode==='move'){assert.notEqual(before.startMs,after.startMs);assert.equal(before.endMs-before.startMs,after.endMs-after.startMs)}
   if(mode==='start'){assert.equal(before.endMs,after.endMs);assert.ok(after.startMs<before.startMs)}
   if(mode==='end'){assert.equal(before.startMs,after.startMs);assert.ok(after.endMs>before.endMs)}
   assert.ok(after.startMs>=0&&after.startMs<after.endMs&&after.endMs<=20000)
  }
  const valid=await state();await p.screenshot({path:'output/touch-'+w+'.png'});
  await swipe('#trim-start',85);assert.deepEqual(await state(),valid);log('Invalid gesture unchanged');
  await swipe(clip('R03'),-12,true);assert.deepEqual(await state(),valid);log('Touch cancellation unchanged');
  await p.reload();await p.waitForSelector('article');assert.deepEqual(await state(),valid);
  await tap('#undo');assert.deepEqual(await read(),records.at(-1).before);
  await tap('#redo');assert.deepEqual(await read(),records.at(-1).after);
  await tap(clip('R05'));await swipe('#trim-end',-8);assert.ok((await read('R05')).endMs<18750);
  await tap('#undo');assert.deepEqual(await read('R05'),original.regions[4]);log('Edge correction & history restored');
  await tap(row('R03')+' .more');await tap(row('R03')+' .edit');
  await tap('#note');await p.keyboard.insertText('【draft】');await tap('#close');
  await tap(row('R02')+' .row');await tap(row('R03')+' .more');await tap(row('R03')+' .edit');
  assert.ok((await p.inputValue('#note')).includes('draft'));await tap('#cancel');
  log('Draft resumed via touch');
  for(let i=0;i<3;i++)await tap('#undo');
  assert.deepEqual((await state()).regions,original.regions);log('Original 5 records match');
  fs.writeFileSync('output/gestures-'+w+'.json',JSON.stringify(records,null,2));
  await p.context().close()
 }
})
