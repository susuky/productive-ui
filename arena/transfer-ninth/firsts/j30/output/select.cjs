const fs=require('node:fs')
require('./browser.cjs')(async({p,width,height,log,go,id,btn,metrics,shot,committed,paste,api,assert,context,mobile})=>{
  await paste(api);
  await go(id('export-button'));await go(id('preview-svg'));
  const preview=id('export-dialog').locator('svg');
  const content=()=>preview.locator('g').textContent();
  assert.equal(await content(),api); 
  await go(btn(/undo/));assert(await p.getByRole('status').isVisible());
  await go(btn(/redo/));assert.equal(await content(),api);
  const selectWord=async (page,svg)=>{
    const at=await svg.locator('text').nth(2).evaluate(t=>{
      const pos=t.getExtentOfChar(3);
      const pt=new DOMPoint(pos.x+pos.width/2,pos.y+pos.height/2).matrixTransform(t.getScreenCTM());
      return {x:pt.x,y:pt.y};
    });
    if(mobile){
      await page.touchscreen.tap(at.x,at.y); await page.touchscreen.tap(at.x,at.y); await page.waitForTimeout(240);
      const tapped=await page.evaluate(()=>getSelection().toString());
      log("double tap",tapped,at,await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.tagName,at));
      if(tapped.trim()==="API")return tapped;
      const cdp=await context.newCDPSession(page);
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[at]});
      await page.waitForTimeout(850);
      log("during hold",await page.evaluate(()=>getSelection().toString()));
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await cdp.detach();
      await page.waitForTimeout(130);
    } else await page.mouse.dblclick(at.x,at.y);
    return page.evaluate(()=>getSelection().toString());
  }
  if(mobile){
    await go(btn(/Preview text/));const b=await id("export-text").boundingBox();
    const touch=await context.newCDPSession(p);
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+29,y:b.y+45}]});
    await p.waitForTimeout(850);
    log("plain PRE control hold",await p.evaluate(()=>getSelection().toString()));
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await touch.detach();await p.waitForTimeout(750);await go(id('preview-svg'));
  }
  const first=await selectWord(p,preview);
  log('selection in live preview:',first);
  const wait=p.waitForEvent('download');await go(id('download-svg'));const file=await wait;
  const saved=await context.newPage();const url=new URL('standalone.svg',p.url()).href;
  const fsPath=await file.path();
  await saved.route(url,r=>r.fulfill({contentType:'image/svg+xml',body:fs.readFileSync(fsPath)}));
  await saved.goto(url);await saved.evaluate(()=>document.fonts.ready);
  const downloaded=await selectWord(saved,saved.locator('svg'));
  log('standalone selection:',downloaded);await saved.close();
  assert.equal(first.trim(),'API'); assert.equal(downloaded.trim(),'API');
  assert.equal(await committed(),api);log('PASS live undo, redo and selection');
})
