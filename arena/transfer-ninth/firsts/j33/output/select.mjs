import {exercise} from './exercise.mjs';
await exercise(async({p,id,click,shot,paste,read,current,fixture,width,height,mobile,assert,url,ctx})=>{
  const text='API <A&B> "source" ─► café     '+ 'x'.repeat(60) + '\n\n   ┌──┐\n   └──┘';
  await paste(text);
  const committed=await current();
  const panel=id('export-dialog');
  await click(id('export-button'));
  const svgPanel=panel.getByRole('button',{name:'SVG preview'});
  const textPanel=panel.getByRole('button',{name:'text',exact:true});
  await click(panel.getByRole('button',{name:'Preview text'}));
  for(const mode of ['basic','extended']){
    await panel.getByLabel('character set',{exact:true}).selectOption(mode);
    for (const n of await panel.getByLabel('wrap',{exact:true}).locator('option').evaluateAll(os=>os.map(o=>o.value))){
      await panel.getByLabel('wrap',{exact:true}).selectOption(n);
      const preview=await id('export-text').textContent();
      await click(svgPanel);
      assert.equal((await panel.locator('svg text').allTextContents()).join('\n'),preview);
      await click(textPanel);
    }
  }
  console.log('24 settings match text preview');
  await panel.getByLabel('wrap',{exact:true}).selectOption('none');
  await click(svgPanel);
  async function select(page){
    const box=await page.locator('svg text').first().evaluate(e=>{
      let rc=e.getBoundingClientRect();return {x:rc.x,y:rc.y+rc.height/2,advance:rc.width/e.textContent.length}
    });
    await page.mouse.move(box.x+1,box.y);await page.mouse.down();await page.mouse.move(box.x+3*box.advance-1,box.y,{steps:8});await page.mouse.up();
    const result=await page.evaluate(()=>window.getSelection().toString());
    console.log('Mouse-selected',result);
    assert.equal(result,'API');
  }
  await select(p);
  await p.keyboard.press('Control+c');
  assert.equal(await read(),'API');
  const pending=p.waitForEvent('download');
  await click(panel.getByRole('button',{name:'download SVG'}));
  const download=await pending;await download.saveAs('output/sample-special.svg');
  const doc=await ctx.newPage();
  await doc.goto(url+'sample-special.svg');await doc.evaluate(()=>document.fonts.ready);
  assert.equal((await doc.locator('text').allTextContents()).join('\n'),committed);
  await select(doc);
  await doc.close();
  await click(id('export-button'));
  assert.equal(await current(),committed);
  await p.keyboard.press("Control+z");
  assert.equal(await current(),'');
  await p.keyboard.press("Control+Shift+z");
  assert.equal(await current(),committed);
  console.log('Reopened XML, copy selection, undo/redo OK');
},[[1440,900]]);
