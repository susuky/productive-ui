const fs=require('node:fs');
require('./browser.cjs')(async ({page,screen,assert,state,sample})=>{
  for(const w of [390,320]){
    console.log('Testing touch input',w);
    const p=await page(w,w===390?640:480);
    const cdp=await p.context().newCDPSession(p);
    await p.evaluate(()=>{
      window.touches=[];
      for(const type of ['pointerdown','pointerup','pointercancel','touchstart','touchmove','touchend']){
        document.addEventListener(type,e=>{
          window.touches.push([e.type,e.pointerType,e.isTrusted,e.target.closest('button')?.dataset.part]);
        },{passive:true,capture:true});
      }
    });
    const row=id=>p.locator('article[data-id="'+id+'"]');
    const chosen=id=>p.locator('.clip.selected[data-region="'+id+'"]');
    const checkSelection=async id=>{
      assert.equal(await chosen(id).count(),1);
      assert.equal(await row(id).getAttribute('class'),'is-active');
      assert.equal(await p.locator('#preview').innerText(),'Preview '+id);
    };
    const get=async id=>(await state(p)).regions.find(r=>r.id===id);
    await screen(p,'home-'+w);
    await row('R03').locator('.pick').tap();
    await checkSelection('R03');
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);
    const width=(await p.locator('#timeline').boundingBox()).width;
    async function drag(id,part,delta,cancel=false){
      const target=chosen(id).locator('[data-part="'+part+'"]');
      const box=await target.boundingBox();
      const x=Math.round(box.x+box.width/2), y=Math.round(box.y+box.height/2);
      assert(x>=0&&x<w&&y>=0&&y<(w===390?640:480));
      let hit=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('button')?.dataset.part,[x,y]);
      console.log('Drag',id,part,x,y,delta,'hit',hit);
      assert.equal(hit,part);
      const send=(type,tx)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:tx==null?[]:[{x:tx,y,id:1,radiusX:4,radiusY:4,force:.85}]});
      await send('touchStart',x);
      for(let i=1;i<=8;i++)await send('touchMove',x+Math.round(delta*i/8));
      await send(cancel?'touchCancel':'touchEnd');
      await p.waitForTimeout(60);
      return Math.round(delta*20000/width);
    }
    const old=sample.regions[2];
    let d=await drag('R03','move',-25);
    let expected={...old,startMs:old.startMs+d,endMs:old.endMs+d};
    assert.deepEqual(await get('R03'),expected);
    assert.equal((await state(p)).history.length,1);
    assert.equal((await state(p)).history.at(-1).id,'R03');
    expected.startMs+=await drag('R03','start',-10);
    assert.deepEqual(await get('R03'),expected);
    expected.endMs+=await drag('R03','end',13);
    assert.deepEqual(await get('R03'),expected);
    await screen(p,'drag-'+w);
    const saved=await state(p);
    fs.writeFileSync("output/touch-events-"+w+".json",JSON.stringify(await p.evaluate(()=>window.touches)));
    assert.equal(saved.history.length,3);
    assert.deepEqual(saved.regions[1],sample.regions[1]);
    await drag('R03','start',74);
    assert.deepEqual(await state(p),saved);
    await drag('R03','move',30,true);
    assert.deepEqual(await state(p),saved);
    console.log('Moved, resized both, invalid and cancelled gestures preserved previous state',expected);
    await p.reload(); await chosen('R03').waitFor();
    await p.locator('#undo').tap();
    assert.deepEqual(await get('R03'),saved.history[2].before);
    await checkSelection('R03');
    await row('R03').locator('.edit').tap();
    await p.locator('#note').tap();
    await p.keyboard.insertText('touch draft ');
    const note=await p.locator('#note').inputValue();
    await p.locator('#back').tap();
    await row('R02').locator('.pick').tap();
    await row('R03').locator('.edit').tap();
    assert.equal(await p.locator('#note').inputValue(),note);
    await p.locator('#start').fill('20000'); await p.locator('#submit').tap();
    assert((await p.locator('#error').innerText()).includes('Start'));
    assert.deepEqual(await get('R03'),saved.history[2].before);
    await p.locator('#start').fill('5741'); await p.locator('#submit').tap();
    assert.equal((await get('R03')).startMs,5741);
    assert.equal((await get('R03')).note,note);
    await row('R02').locator('.seek').tap();
    assert.equal(await p.locator('#recording').evaluate(a=>a.currentTime),4.2);
    await p.locator('#preview').tap();
    await p.waitForFunction(()=>document.querySelector('audio').currentTime>4.25);
    await p.waitForFunction(()=>document.querySelector('audio').paused);
    assert.equal(await p.locator('#recording').evaluate(a=>a.currentTime),6.1);
    await p.locator('#add').tap();await p.locator('#label').fill('New marker');await p.locator('#submit').tap();
    assert.equal((await get('R06')).startMs,6100);
    await row('R06').locator('.delete').tap();
    assert.equal(await get('R06'),undefined);
    await p.locator('#undo').tap();
    assert.equal((await get('R06')).label,'New marker');
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);
    console.log('Reopened, undo, preserved draft, validation, overlapping exact edit, seek, preview, add/delete/undo passed.');
    await p.close();
  }
});
