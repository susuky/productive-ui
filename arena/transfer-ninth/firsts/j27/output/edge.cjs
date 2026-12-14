const {test}=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
test(async({p,width,height,id,btn,use,read,paste,shot,example})=>{
  await use(id('export-button'));
  assert(await btn('Download SVG').isDisabled());
  await use(btn('Preview SVG'));
  await p.getByText('Draw on the canvas to start a preview.').waitFor();
  await use(id('file-button'));
  await use(btn('[new drawing]'));
  await p.locator('input').fill('Spec & Build');
  await p.keyboard.press('Enter');
  await p.waitForURL(/local/);
  await use(id('file-button'));
  await use(id('tool-text'));
  await p.mouse.click(577,389);
  await p.keyboard.type('typed & < >');
  await use(id('export-button'));
  await use(btn('Preview SVG'));
  const rows=p.locator('[aria-label="SVG preview"] svg text');
  assert.equal(await rows.first().textContent(),'typed & < >');
  await p.keyboard.press('Escape');
  await use(id('tool-boxes'));
  assert.equal(await read(),'typed & < >');
  await use(btn('[undo]'));
  const content='A  <tag> & "]]>" '+ '─'.repeat(120)+'►\n\n    bottom   ☼\n        end';
  await paste(content);
  const expected=await read();
  await use(id('export-button'));
  await use(btn('Preview SVG'));
  await btn('Show SVG at actual size').waitFor();
  await shot('long');
  await use(btn('Show SVG at actual size'));
  const stage=p.getByLabel('SVG preview',{exact:true});
  console.log('real size',await stage.evaluate(e=>[e.clientWidth,e.scrollWidth]));
  assert(await stage.evaluate(e=>e.scrollWidth>e.clientWidth));
  await use(btn('Fit SVG to preview'));
  assert.equal((await rows.allTextContents()).join('\n'),expected);
  const [d]=await Promise.all([p.waitForEvent('download'),use(btn('Download SVG'))]);
  await d.saveAs('output/named.svg');
  console.log(d.suggestedFilename());
  assert.equal(d.suggestedFilename(),'Spec & Build.svg');
  const downloaded=fs.readFileSync('output/named.svg','utf8');
  const parsed=await p.evaluate(xml=>[...new DOMParser().parseFromString(xml,'image/svg+xml').querySelectorAll('text')].map(t=>t.textContent).join('\n'),downloaded);
  assert.equal(parsed,expected);
  for(const charset of ['basic','extended']){
    await p.getByLabel('character set',{exact:true}).selectOption(charset);
    const wrap=p.getByLabel('wrap',{exact:true});
    for(const value of await wrap.locator('option').evaluateAll(opts=>opts.map(o=>o.value))){
      await wrap.selectOption(value);
      const lines=(await rows.allTextContents()).join('\n');
      await use(btn('Preview text'));
      assert.equal(await id('export-text').textContent(),lines);
      await use(btn('Preview SVG'));
    }
  }
  assert.equal(await read(),expected);
  console.log('PASS empty, uncommitted text preserved, named file, special XML, all 24 character/wrapper matches and zoom');
},false,[[1440,900]]);
