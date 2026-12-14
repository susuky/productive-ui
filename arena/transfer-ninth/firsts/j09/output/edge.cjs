const {run}=require('./browser.cjs');
run('edge',async p=>{
  const {page,mobile,width,act,id,text,paste,assert,log}=p;
  const button=name=>page.getByRole('button',{name});
  const show=async()=>{await act(id('export-button'));await act(button('preview SVG'))};
  const content=()=>page.locator('svg g').textContent();
  if(!mobile){
    await act(id('tool-text'));await page.mouse.click(470,530);await page.keyboard.type('LIVE');
    assert.equal(await text(),'');
    await show();assert.equal(await content(),'LIVE');assert.equal(await text(),'');
    await act(id('export-button'));await page.mouse.click(510,530);await page.keyboard.type('!');
    await page.keyboard.press('Enter');assert.equal(await text(),'LIVE!');
    await show();assert.equal(await content(),'LIVE!');
    await act(id('export-button'));await page.keyboard.press('Control+z');assert.equal(await text(),'');
    log('previewed uncommitted text, kept typing, committed, closed and keyboard undo OK');
  }
  await act(id('tool-boxes'));
  const edge='+'+'-'.repeat(152)+'+';
  const source=[edge,...Array.from({length:60},(_,i)=>'|'+('Node '+i+'   A < B > C & "Q"').padEnd(152)+'|'),edge].join('\n');
  await paste(source);
  await show();assert.equal(await content(),source);
  const dims=await page.evaluate(()=>{
    const svg=document.querySelector('svg'), el=svg.parentElement, button=document.querySelector('[data-testid=download-svg]');
    return {preview:[el.clientWidth,el.clientHeight],scroll:[el.scrollWidth,el.scrollHeight],
      exported:[svg.width.baseVal.value,svg.height.baseVal.value],bottom:button.getBoundingClientRect().bottom,screen:[innerWidth,innerHeight]};
  });
  log('large diagram',dims);assert.deepEqual(dims.preview,dims.scroll);assert.ok(dims.bottom<=dims.screen[1]);
  await act(page.getByText('[undo]'));assert.ok(await page.getByRole('status').isVisible());
  await act(page.getByText('[redo]'));assert.equal(await content(),source);
  await act(button('100%'));await act(button('fit'));
  const [file]=await Promise.all([page.waitForEvent('download'),act(id('download-svg'))]);const xml=require('node:fs').readFileSync(await file.path(),'utf8');
  assert.equal(await page.evaluate(x=>new DOMParser().parseFromString(x,'image/svg+xml').querySelector('g')?.textContent,xml),source);
  log('large download and live preview on undo/redo verified',width);
});
