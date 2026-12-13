require('./run.cjs')(async ({open,assert,sample})=>{
  for(const [w,h,zoom] of [[390,844,0],[320,568,2],[1280,760,0]]) {
    const p=await open(w,h);
    const box=()=>p.locator('#paper').boundingBox();
    const read=(name)=>p.locator('[name="'+name+'"]').inputValue();
    const check=async(x,y)=>{
      assert.ok(Math.abs(Number(await read('x'))-x)<1);
      assert.ok(Math.abs(Number(await read('y'))-y)<1);
    };
    const art=p.locator('#paper [data-id="studio-21"]');
    const initial=await box();
    await art.click();
    for(let i=0;i<zoom;i++) await p.locator('#larger').click();
    const paper=await box();
    if(zoom)assert.ok(paper.width>initial.width*1.4);
    let x=paper.x+paper.width*153/210, y=paper.y+paper.height*37/297;
    const delta=paper.width/210;
    if (w<721) {
      const session=await p.context().newCDPSession(p);
      const touch=async(type,mx,my)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+mx*delta,y:y+my*delta}]});
      await touch('touchStart',0,0);
      await touch('touchMove',-5,5);
      await touch('touchMove',-10,10);
      await touch('touchEnd',-10,10);
    } else {
      await p.mouse.move(x,y);
      await p.mouse.down();
      await p.mouse.move(x-delta*10,y+delta*10,{steps:6});
      await p.mouse.up();
    }
    await p.locator('#undo:enabled').waitFor();
    await check(98,22);
    assert.match(await p.locator('#warning').textContent(),/Overlaps #01/);
    await p.locator('#undo').click();
    await check(108,12);
    assert.equal(await p.locator('#undo').isDisabled(),true);
    assert.equal(await read('date'),'2027-03-21');
    await p.locator('#fit').click();
    assert.equal((await box()).width,initial.width);
    const xInput=p.locator('input[name="x"]');
    await xInput.fill('102');
    await xInput.press('Enter');
    assert.equal(await p.locator('#warning').textContent(),'');
    await xInput.fill('101.99');
    await xInput.press('Enter');
    assert.match(await p.locator('#warning').textContent(),/Overlaps #01/);
    console.log('PASS gesture',w,h,'zoom clicks',zoom,'undo in one step, 0 vs 0.01 mm overlap');
    await p.close();
  }
});
