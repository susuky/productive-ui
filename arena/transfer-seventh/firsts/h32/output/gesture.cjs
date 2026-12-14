const run=require('./runner.cjs');
run(async({open,devices,assert,sample,fs})=>{
 const results=await Promise.allSettled(devices.map(async device=>{
  const p=await open(device), [w,h]=device,touch=w<600;
  const cd=await p.context().newCDPSession(p);
  const log=(...v)=>console.log(w,...v);
  const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:v1')));
  const press=sel=>touch?p.tap(sel):p.click(sel);
  const cap=state=>p.screenshot({path:'output/'+state+'-'+w+'.png'});
  await cap('cold');
  await p.evaluate(()=>{
    window.touchlog=[];
    for(let e of ['pointerdown','pointermove','pointerup','pointercancel'])document.addEventListener(e,evt=>{touchlog.push([evt.pointerType,evt.type,evt.clientX,evt.clientY,evt.isTrusted])})
  });
  await press('article[data-id=R03] .pick');
  let selected=await read();
  assert.equal(selected.workspace.selectedId,'R03');
  assert.deepEqual(selected.regions,sample.regions);
  const dims=await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]);
  assert.deepEqual(dims,[w,h,w]);
  async function slide(sel,by,cancel=false){
   const box=await p.locator(sel).boundingBox(), wave=await p.locator('#waveform').boundingBox();
   const x=Math.round(box.x+box.width/2),y=Math.round(box.y+box.height/2);
   const result=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('[data-handle]')?.id,[x,y]);
   assert.equal('#'+result,sel);
   const step=async(type,point)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:['touchEnd','touchCancel'].includes(type)?[]:[{x:point,y,id:0}]});
   let delta=Math.round(20000*by/wave.width);
   const initial=await read(),orig=initial.regions[2];
   let expected={...orig,startMs:orig.startMs+(sel==='#trim-end'?0:delta),endMs:orig.endMs+(sel==='#trim-start'?0:delta)};
   if(cancel||expected.startMs>=expected.endMs||expected.startMs<0||expected.endMs>20000)expected=orig;
   await p.evaluate(()=>window.touchlog=[]);
   if(touch){
    await step('touchStart',x);
    for(let i=1;i<=8;i++)await step('touchMove',Math.round(x+by*(i/8)));
    if(cancel)await step('touchCancel');else await step('touchEnd')
   }else{
    await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+by,y,{steps:8});
    if(cancel)await p.keyboard.press('Escape');await p.mouse.up()
   }
   await p.waitForTimeout(60);
   const final=await read(),events=await p.evaluate(()=>window.touchlog);
   log({sel,cancel,by,delta,x,y,width:wave.width,expected:[expected.startMs,expected.endMs],actual:[final.regions[2].startMs,final.regions[2].endMs],history:final.history.length,events});
   assert.deepEqual(final.regions,initial.regions.map(r=>r.id==='R03'?expected:r));
   assert.equal(final.history.length,initial.history.length+(orig===expected?0:1));
   assert.equal(events[0][0],touch?'touch':'mouse');assert.ok(events.every(e=>e[4]));
   if(sel==='#move')assert.equal(orig.endMs-orig.startMs,expected.endMs-expected.startMs);
  }
  await slide('#move',touch?46:196);
  await cap('moved');
  await slide('#trim-start',touch?-33:-108);
  await slide('#trim-end',touch?35:82);
  await cap('resized');
  await slide('#move',-33,true);
  await slide('#trim-start',touch?129:334);
  const prior=await read();
  await p.reload();await p.waitForSelector('#detail');
  assert.equal(await p.innerText('#active-id'),'R03');
  await press('#undo');const reverted=await read();
  assert.deepEqual(reverted.regions[2],prior.history.at(-1).before);
  await press('#redo');assert.deepEqual((await read()).regions,prior.regions);
  log('PASS reload, undo and redo');
  await press('#detail');await p.fill('#start','10500');await p.fill('#end','10500');await press('button[type=submit]');
  assert.deepEqual((await read()).regions,prior.regions);assert.ok(await p.isVisible('#error'));
  await cap('invalid');
  await press('#cancel');assert.deepEqual((await read()).history,prior.history);
  log('PASS invalid exact edit canceled');
 }));
 results.forEach((r,i)=>console.log(devices[i],r));assert.ok(results.every(r=>r.status==='fulfilled'))
})
