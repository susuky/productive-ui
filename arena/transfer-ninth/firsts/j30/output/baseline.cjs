require('./browser.cjs')(async({p,width,height,log,go,id,btn,metrics,shot,committed,paste,drag,mobile,api,assert})=>{
  await go(id('tool-boxes')); await drag(width*.22,height*.45,width*.72,height*.67);
  const box=await committed(); log('native draw',box); assert(box.includes('┌'));
  await go(btn(/undo/)); assert.equal(await committed(),'');
  await go(btn(/redo/)); assert.equal(await committed(),box);
  if(!mobile){await go(btn(/undo/)); await paste(api); assert.equal(await committed(),api)}
  await go(id('export-button')); await go(btn(/preview/));
  log('export',await metrics(),await id('export-text').textContent());
  await shot('before');
  await go(btn(/extended/)); await go(btn(/basic/)); 
  await go(btn(/none/)); await go(btn(/hash/)); 
  log('configured',await metrics(),await id('export-text').textContent());
  if(!mobile){await go(id('copy-to-clipboard'));assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),await id('export-text').textContent())}
  log('PASS native');
})
