const run=require('./browser.cjs');
run(async({open,read,tabTo,activate,snap,assert,fs,widths,origin})=>{
 const sample=JSON.parse(fs.readFileSync('input/session.json'));
 const old=JSON.parse(fs.readFileSync('output/starter-session.json'));
 let issues=0;
 if(!process.argv[2]){
   const page=await open(1440,old);
   assert.deepEqual(await read(page),old);
   await page.reload();await page.waitForSelector('article');
   await activate(page,'#undo');
   const upgraded=await read(page);
   assert.deepEqual(upgraded.regions.slice(0,5),sample.regions);
   assert.equal(upgraded.history[0].id,'R06');
   console.log('PASS: Upgraded old local session unchanged, reload + keyboard undo uses original history');
   await page.context().close();
 }
 for(const w of (process.argv[2]?[Number(process.argv[2])]:widths)){
   let p;
   try{
     p=await open(w);
     const phone=w<500;
     const cdp=await p.context().newCDPSession(p);
     const act=sel=>phone?p.locator(sel).tap():activate(p,sel);
     const field=async(sel,value)=>{
       if(phone) {
         await p.locator(sel).tap();
         const length=(await p.locator(sel).inputValue()).length;
         for(let i=0;i<length+1;i++)await p.keyboard.press('Backspace');
         for(let i=0;i<length+1;i++)await p.keyboard.press('Delete');
         await p.keyboard.insertText(value);
       } else {
         await tabTo(p,sel);await p.keyboard.press('Control+a');await p.keyboard.insertText(value);
       }
       assert.equal(await p.locator(sel).inputValue(),value);
     };
     const reload=async()=>{await p.reload();await p.waitForSelector('article')};
     const session=()=>read(p);
     const current=async id=>(await session()).regions.find(r=>r.id===id);
     const choose=async path=>{
       const loading=p.waitForEvent('filechooser');await act('#open');
       await (await loading).setFiles(path);
       await p.waitForSelector('#status:text("Opened")');
     };
     const save=async(btn,type)=>{
       const getting=p.waitForEvent('download');await act(btn);
       const d=await getting;
       const dest='output/'+w+'-'+type+'-'+d.suggestedFilename();
       await d.saveAs(dest);return dest;
     };
     const move=async(part,dx,cancel=false)=>{
       const button=p.locator('#'+part+'-handle');
       const box=await button.boundingBox();
       const x=box.x+box.width/2,y=box.y+box.height/2;
       const target=await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.closest('[data-drag]')?.dataset.drag,{x,y});
       assert.equal(target,part);
       if(phone){
         const send=(type,left)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:left===null?[]:[{x:left,y,id:0,radiusX:4,radiusY:4,force:1}]});
         await send('touchStart',x);
         for(let i=1;i<=6;i++)await send('touchMove',x+dx*i/6);
         await send(cancel?'touchCancel':'touchEnd',null);
       } else{
         await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y,{steps:8});
         if(cancel)await p.keyboard.press('Escape');
         await p.mouse.up();
       }
       await p.waitForTimeout(85);
     };
     const preview=async r=>{
       await act('#preview');
       await p.waitForFunction(()=>!document.querySelector('audio').paused);
       const start=await p.locator('audio').evaluate(a=>a.currentTime*1000);
       assert.ok(start>=r.startMs-1&&start<r.startMs+400,'Preview began at '+start);
       await p.waitForFunction(()=>document.querySelector('audio').paused);
       const end=await p.locator('audio').evaluate(a=>a.currentTime*1000);
       assert.ok(Math.abs(end-r.endMs)<1,'Preview ended at '+end);
       console.log(w,'PASS preview',start,end);
     };
     await snap(p,'home-'+w);
     await choose('input/session.json');
     assert.deepEqual(await session(),sample);
     if(!phone) {
       await tabTo(p,'audio');await p.keyboard.press('Space');await p.waitForFunction(()=>document.querySelector('audio').currentTime>.05);
       await p.keyboard.press('Space');
     } else {
       const a=await p.locator('audio').boundingBox();
       await p.touchscreen.tap(a.x+23,a.y+a.height/2);
       await p.waitForFunction(()=>!document.querySelector('audio').paused);
       await p.touchscreen.tap(a.x+23,a.y+a.height/2);
     }
     await act('article[data-id=R02] .seek');
     assert.equal(await p.locator('audio').evaluate(a=>a.currentTime),4.2);
     await act('article[data-id=R03] .select-row');
     assert.equal(await p.locator('.band.chosen').getAttribute('data-id'),'R03');
     assert.equal(await p.locator('#current-time').textContent(),'9200–10500 ms');
     console.log(w,'PASS sample open, full playback, seek and list selection');
     if(!phone){
       for(const [part,start,end] of [['move',9201,10501],['start',9202,10501],['end',9202,10502]]){
         await tabTo(p,'#'+part+'-handle');await p.keyboard.press('ArrowRight');
         const r=await current('R03');assert.deepEqual([r.startMs,r.endMs],[start,end]);
       }
       for(let i=0;i<3;i++)await act('#undo');
       assert.deepEqual(await session(),sample);
       console.log('PASS keyboard adjustments at 1 ms and history rewind');
     }
     const track=(await p.locator('#waveform').boundingBox()).width;
     await move('move',Math.round(-track*.213));
     let r=await current('R03');
     assert.equal(r.endMs-r.startMs,1300);
     assert.ok(r.startMs<6100&&r.startMs>4200);
     assert.equal((await session()).history.length,1);
     const shifted=r;
     await move('start',Math.round(-track*.025));
     r=await current('R03');
     assert.ok(r.startMs<shifted.startMs);
     assert.equal(r.endMs,shifted.endMs);
     const left=r;
     await move('end',Math.round(track*.036));
     r=await current('R03');
     assert.ok(r.endMs>left.endMs);
     assert.equal(r.startMs,left.startMs);
     const dragged=await session();assert.equal(dragged.history.length,3);
     assert.deepEqual(dragged.regions.filter(x=>x.id!=='R03'),sample.regions.filter(x=>x.id!=='R03'));
     await snap(p,'overlap-'+w);
     console.log(w,'PASS',phone?'touchStart/moves/end':'mouse drags',dragged.history.map(e=>[e.after.startMs,e.after.endMs]));
     await move('start',Math.round(track*.25));
     assert.deepEqual(await session(),dragged);
     await move('move',Math.round(track*.1),true);
     assert.deepEqual(await session(),dragged);
     console.log(w,'PASS crossed start and cancelled gesture keep previous edit');
     await preview(r);
     await act('article[data-id=R03] .edit');
     await field('#label','Bell, "East"');
     await field('#note','East gate, "chime" — Zoë\nAgain.');
     await field('#start','5001');
     await field('#end','6702');
     await act('.band[data-id=R02] .marker');
     await field('#find','east');
     assert.equal(await p.locator('article').count(),1);
     await act('article[data-id=R03] .edit');
     await reload();
     assert.equal(await p.locator('#current-id').textContent(),'R03');
     assert.equal(await p.locator('#find').inputValue(),'east');
     assert.equal(await p.locator('#label').inputValue(),'Bell, "East"');
     assert.equal(await p.locator('#note').inputValue(),'East gate, "chime" — Zoë\nAgain.');
     assert.deepEqual(await session(),dragged);
     await snap(p,'draft-'+w);
     console.log(w,'PASS draft, selection and filter persistence through navigation and reload');
     for(const end of ['5001','5000','20001','6000.5','']){
       await field('#end',end);
       await act('button[type=submit]');
       assert.ok(await p.locator('#error').isVisible());
       assert.deepEqual(await session(),dragged);
     }
     await snap(p,'invalid-'+w);
     await field('#end','6702');
     await act('button[type=submit]');
     const changed=await session();
     const updated=await current('R03');
     assert.deepEqual([updated.startMs,updated.endMs,updated.tags],[5001,6702,['east']]);
     assert.equal(changed.history.length,4);
     console.log(w,'PASS invalid edits retained prior data, exact edit committed with tags');
     assert.equal(await p.locator('article').count(),1);
     const json=await save('#save','filtered');
     const csv=await save('#csv','filtered');
     assert.deepEqual(JSON.parse(fs.readFileSync(json)),changed);
     const content=fs.readFileSync(csv,'utf8');
     assert.ok(content.startsWith('id,label,startMs,endMs,note'));
     assert.ok(content.includes('R05,Wind,17100,18750,"Checked by Zoë, ""quiet"" section."'));
     assert.ok(content.includes('R04,Footsteps,13500,15800,"Keep both steps,\nthen the pause."'));
     assert.ok(content.includes('R03,"Bell, ""East""",5001,6702,"East gate, ""chime"" — Zoë\nAgain."'));
     console.log(w,'PASS real JSON/CSV downloads include all rows, history, embedded newline, comma, quote, Unicode');
     await reload();
     await act('#undo');
     assert.deepEqual(await session(),dragged);
     console.log(w,'PASS reload + undo restores last drag');
     await p.context().close();
     p=await open(w);await choose(json);
     assert.deepEqual(await session(),changed);
     await act('#undo');
     assert.deepEqual(await session(),dragged);
     await act('article[data-id=R03] .edit');
     await field('#start','4300');await act('button[type=submit]');
     assert.equal((await current('R03')).startMs,4300);
     console.log(w,'PASS fresh context imported actual file, undid edit and resumed precise editing');
     await act('#add');
     await field('#label','A new sound');
     await act('button[type=submit]');
     const added=await session();
     assert.equal(added.regions.length,6);
     await act('article[data-id=R02] .delete');
     assert.equal((await session()).regions.length,5);
     await reload();await act('#undo');assert.deepEqual(await session(),added);
     await act('#undo');
     assert.equal((await session()).regions.length,5);
     await snap(p,'continued-'+w);
     console.log(w,'PASS add, delete, reload, undo delete restores original order, undo add');
   }catch(error){
     issues++;
     console.error(w,'FAIL',error.stack);
     if(p&&!p.isClosed())await snap(p,'issue-'+w);
   }finally{
     if(p&&!p.isClosed())await p.context().close();
   }
 }
 assert.equal(issues,0);
});
