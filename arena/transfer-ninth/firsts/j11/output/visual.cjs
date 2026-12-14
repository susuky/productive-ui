require('./check.cjs')(async ({open,assert})=>{
 for(const [w,h] of [[1440,900],[390,640],[320,480]]){
  const p=await open(w,h);
  await p.waitForSelector('#target');
  await p.screenshot({path:'output/final'+w+'.png'});
  const check=async stage=>{
    const clipped = await p.evaluate(()=>[...document.querySelectorAll('button, textarea, input, select, a, .workspace, #catalog, #review, #content')].filter(el=>{
     const b=el.getBoundingClientRect();
     return b.width && (b.x < -1 || b.right > innerWidth+1);
    }).map(el=>el.id||el.className));
    assert.deepEqual(clipped,[],stage);
  };
  await check('edit');
  if(w===1440){
    await p.keyboard.press('Control+Enter');
    await p.keyboard.insertText('工作中');
    await check('first approved');
    await p.keyboard.press('Control+k');
    await p.keyboard.insertText('bell');
    await p.keyboard.press('Enter');
    await p.keyboard.press('Control+Enter');
    await check('result exhausted');
  }else{
    await p.tap('#browse');
    await check('list');
    if(w===320)await p.screenshot({path:'output/listFixed320.png'});
    await p.locator('#rows button').nth(2).tap();
    await p.fill('#target','{total}');
    await p.tap('#approve');
    await check('invalid draft');
    if(w===320)await p.screenshot({path:'output/invalidFixed320.png'});
    await p.tap('#draft');
    await check('saved and advanced');
    if(w===390)await p.screenshot({path:'output/draft390.png'});
  }
  console.log('PASS no horizontal clipping at',w);
  await p.close();
 }
});
