const {run}=require('./browser.cjs');
run('native',async ({page,width,mobile,shot,measure,log,act,id,paste,text,sample,assert})=>{
  if(!mobile){
    await act(id('tool-boxes'));await page.mouse.move(530,350);await page.mouse.down();
    await page.mouse.move(620,425,{steps:10});await page.mouse.up();
    const box=await text();assert.ok(box.includes('┌'));log('box',box);
    await page.getByText('[undo]').click();assert.equal(await text(),'');
    await page.getByText('[redo]').click();assert.equal(await text(),box);
    await page.getByText('[undo]').click();
  }
  await paste(sample); assert.equal(await text(),sample);
  await act(id('export-button'));
  await act(page.getByText('[preview]'));assert.equal(await id('export-text').textContent(),sample);
  await act(id('copy-to-clipboard')); assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),sample);
  await act(page.getByRole('button',{name:/extended/})); await act(page.getByRole('button',{name:/basic/}));
  await act(page.getByRole('button',{name:/none/})); log('wrap menu',await measure());
  await act(page.getByRole('button',{name:/hash/}));
  const formatted=await id('export-text').textContent(); assert.ok(formatted.startsWith('# +'));
  await act(id('copy-to-clipboard'));assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),formatted);
  log('native formatted text',formatted,'size',await measure());
  if(width!==390)await shot('preview');
  await act(id('export-button'));assert.equal(await text(),sample);
});
