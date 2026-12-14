const fs=require('node:fs');
require('./browser.cjs')(async({p,width,height,log,go,id,btn,metrics,shot,committed,paste,api,assert,context})=>{
  await paste(api);
  const localURL=p.url();
  await go(id('file-button')); await go(btn(/^share$/)); 
  const link=await p.evaluate(()=>navigator.clipboard.readText());
  assert(link.includes('#/share/'));
  await p.goto(link); await p.getByText(/shared drawing/i).first().waitFor();
  log('share result',await metrics(), 'loaded', await committed()===api);
  assert.equal(await committed(),api);
  await go(id('export-button')); await go(id('preview-svg'));
  await go(btn(/wrap:/));await go(p.getByRole('menuitemradio').nth(3));
  const svg=id('export-dialog').locator('svg');
  const expected='u"""\n'+api+'\n"""';
  assert.equal(await svg.locator('g').textContent(),expected);
  const bbox=await id('export-dialog').boundingBox();
  log('shared drawing, triple quotes',bbox,await metrics());
  assert(bbox.y+bbox.height<=height);assert.deepEqual(await metrics(),[width,height,width,height]);
  const wait=p.waitForEvent('download'); await go(id('download-svg'));const file=await wait;
  const xml=fs.readFileSync(await file.path(),'utf8');
  assert.equal(await p.evaluate(x=>new DOMParser().parseFromString(x,'image/svg+xml').querySelector('g').textContent,xml),expected);
  await go(id('export-button'));await p.goto(localURL);await p.locator('canvas').waitFor();
  assert.equal(await committed(),api);await go(btn(/undo/));assert.equal(await committed(),'');
  await go(btn(/redo/));assert.equal(await committed(),api);
  log('PASS native share link, shared export + download, return to editable drawing');
})
