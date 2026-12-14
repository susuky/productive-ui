require('./browser.cjs')(async ({page,assert,screen,state,sample})=>{
 for (const [w,h] of [[1440,900],[390,640],[320,480]]) {
   const p=await page(w,h);
   const touch=w!==1440, cdp=touch&&await p.context().newCDPSession(p);
   await p.evaluate(()=>{for(const type of ["pointerdown","pointerup","click","pointercancel","touchend"])document.addEventListener(type,e=>console.log(type,e.target.closest("button")?.className,e.clientX,e.clientY),true)}); p.on("console",msg=>console.log(msg.text()));
   const click=selector=>p.locator(selector)[touch?'tap':'click']();
   const get=async id=>(await state(p)).regions.find(r=>r.id===id);
   async function position(part){
     let b=await p.locator('.clip.selected [data-part='+part+']').boundingBox();
     const x=Math.round(b.x+b.width/2),y=Math.round(b.y+b.height/2);
     const hit=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('button')?.dataset.part,[x,y]);
     assert.equal(hit,part,'Hit test '+part+' '+x+','+y+' returned '+hit);
     return [x,y];
   }
   async function drag(part,to){
     const [x,y]=await position(part);
     if(touch){
       const send=(type,tx)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:tx===undefined?[]:[{x:tx,y,id:1}]});
       await send('touchStart',x);
       for(let i=1;i<=6;++i)await send('touchMove',x+Math.round((to-x)*i/6));
       await send('touchEnd');
     }else{
       await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(to,y,{steps:10});await p.mouse.up();
     }
     await p.waitForTimeout(50);
   }
   const width=await p.locator('#timeline').evaluate(t=>t.clientWidth);
   if(!touch){
     await click('.clip[data-region=R02] .body');
     await drag('move',(await position('move'))[0]+40);
     const moved=await get('R02');
     assert.equal(moved.endMs-moved.startMs,1900);
     assert.equal(moved.startMs,4200+Math.round(40*20000/width));
     await drag('start',(await position('start'))[0]-24);
     assert.equal((await get('R02')).endMs,moved.endMs);
     await drag('end',(await position('end'))[0]+24);
     assert.equal((await get('R02')).endMs,moved.endMs+Math.round(24*20000/width));
     assert.equal((await state(p)).history.length,3);
     await screen(p,'desktop-drag');
     await click('article[data-id=R01] .pick');
   }
   await drag('move',2);
   assert.deepEqual(await get('R01'),{...sample.regions[0],startMs:0,endMs:1900});
   for(const part of ['start','move','end'])await position(part);
   await drag('move',w-2);
   assert.deepEqual(await get('R01'),{...sample.regions[0],startMs:18100,endMs:20000});
   for(const part of ['start','move','end'])await position(part);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);
   await screen(p,'edge-'+w);
   await click('article[data-id=R01] .edit');await p.locator('#start').fill('19999');await click('#submit');
   await click('article[data-id=R01] .pick');
   assert.equal((await get('R01')).startMs,19999);
   for(const part of ['start','move','end'])await position(part);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);
   await click('#undo');assert.equal((await get('R01')).startMs,18100);
   console.log(w,'verified clamps at 0 and 20000 with duration preserved, separate targets even at 1 ms, undo and width');
   await p.close();
 }
});
