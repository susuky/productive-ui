const assert=require('node:assert/strict');
require('./harness.cjs')(async({open,fs,base})=>{
 const state=async p=>p.evaluate(()=>({dot:GraphvizOnline.editor.getValue(),engine:document.querySelector('#engine select').value,selectedNode:document.querySelector('#nodes').value,note:document.querySelector('#note').value}));
 const dot=fs.readFileSync('input/dependencies.dot','utf8');
 const first='東域 ↔ check\nReview “east” & <next>  \n\nConfirm.';
 const second='West #1\nIndependent draft!';
 const step=async (name,fn)=>{try{await fn();console.log('PASS',name)}catch(e){console.error('FAIL',name,e);process.exitCode=1}};
 const save=async (p,selector)=>{
  const [download]=await Promise.all([p.waitForEvent('download'),p.click(selector)]);
  const name='output/'+download.suggestedFilename();
  await download.saveAs(name);
  return name;
 };
 for (const [w,h] of [[1440,900],[390,640],[320,480]]) {
  const p=await open(w,h);
  const click=selector=>w<500?p.locator(selector).tap():p.locator(selector).click();
  const choose=id=>click('[data-node-id="'+id+'"]');
  await p.waitForSelector('.node');
  await step('initial dependencies and neighbors '+w,async()=>{
   assert.deepEqual(await state(p),{dot,engine:'dot',selectedNode:'records',note:''});
   assert.deepEqual(await p.locator('#incoming code').allTextContents(),['check_east','check_west']);
   assert.deepEqual(await p.locator('#outgoing code').allTextContents(),['publish']);
   const box=await p.locator('#note').boundingBox();
   console.log('note bottom',box.y+box.height);
   assert.ok(box.y+box.height<=h);
  });
  await step('separate duplicate labels and correction '+w,async()=>{
   await click('#incoming button:first-child code');
   assert.equal((await state(p)).selectedNode,'check_east');
   assert.deepEqual(await p.locator('#incoming code').allTextContents(),['intake']);
   assert.deepEqual(await p.locator('#outgoing code').allTextContents(),['records']);
   await p.fill('#note','correction');
   await p.fill('#note',first);
   await choose('check_west');
   assert.equal((await state(p)).note,'');
   await p.fill('#note',second);
   await choose('check_east');
   assert.equal((await state(p)).note,first);
   await p.waitForTimeout(180);
   await p.screenshot({path:'output/notes'+w+'.png'});
  });
  await step('pan/zoom and DOT switch '+w,async()=>{
   const box=async()=>p.locator('[data-node-id="records"]').boundingBox();
   const org=await box();
   await click('#zoom-in');
   await p.waitForTimeout(130);
   assert.ok((await box()).width>org.width);
   if(w===1440) {
    let r=await box();
    await p.mouse.move(r.x,r.y-35);await p.mouse.down();
    await p.mouse.move(r.x-75,r.y-16,{steps:5});await p.mouse.up();
    await p.waitForTimeout(140);
    assert.ok(Math.abs((await box()).x-r.x)>20);
   }
   const after=await box();
   await click('button[data-view="dot"]');
   await click(w===1440?'button[data-view="split"]':'#toggle-btn');
   await p.waitForTimeout(250);
   const end=await box();
   console.log('camera',after,end);
   assert.ok(Math.abs(end.x-after.x)<2 && Math.abs(end.width-after.width)<2);
   assert.equal((await state(p)).note,first);
   await click('#fit');
  });
  await step('Ace edit, Undo, Find and settings '+w,async()=>{
   await click('button[data-view="dot"]');
   await p.keyboard.press('Control+End');await p.keyboard.insertText('// appended');
   assert.ok((await state(p)).dot.endsWith('// appended'));
   const caret=()=>p.evaluate(()=>[GraphvizOnline.editor.getCursorPosition(),GraphvizOnline.editor.session.getScrollTop()]);
   await p.waitForTimeout(150);
   const before=await caret();
   await click('#toggle-btn');
   await click('button[data-view="dot"]');
   await p.waitForTimeout(150);
   const after=await caret();
   console.log('caret',before,after);
   assert.deepEqual(before[0],after[0]);
   await p.keyboard.press('Control+z');
   assert.equal((await state(p)).dot,dot);
   await p.keyboard.press('Control+f');
   await p.waitForSelector('.ace_search');
   await p.fill('.ace_search_field:first-child','check_west');
   await p.keyboard.press('Enter');await p.keyboard.press('Escape');
   assert.equal(await p.evaluate(()=>GraphvizOnline.editor.getSelectedText()),'check_west');
   await click('#settings');
   await p.waitForSelector('#ace_settingsmenu');
   assert.ok(await p.locator('#ace_settingsmenu tr').count()>9);
   await p.keyboard.press('Escape');
  });
  await step('new engine and portable review link '+w,async()=>{
   await click('#toggle-btn');
   await p.selectOption('#engine select','circo');
   await p.waitForTimeout(300);
   await click('#share');
   const url=await p.inputValue('#shareurl');
   assert.ok(url.includes('compressed='));
   await p.keyboard.press('Escape');
   const fresh=await open(w===1440?320:1440,w===1440?480:900,url);
   await fresh.waitForSelector('.node');
   assert.deepEqual(await state(fresh),{dot,engine:'circo',selectedNode:'check_east',note:first});
   await fresh.click('[data-node-id="check_west"]');
   assert.equal((await state(fresh)).note,second);
   await fresh.fill('#note','Updated\nfrom recipient');
   await fresh.waitForTimeout(320);
   await fresh.reload();
   await fresh.waitForSelector('.node');
   assert.equal((await state(fresh)).note,'Updated\nfrom recipient');
   await fresh.click('[data-node-id="check_east"]');
   assert.equal((await state(fresh)).note,first);
   await fresh.context().close();
  });
  await step('open downloaded JSON in fresh device '+w,async()=>{
   const file=await save(p,'#save');
   const expected={dot,engine:'circo',selectedNode:'check_east',notes:{check_east:first,check_west:second}};
   assert.deepEqual(JSON.parse(fs.readFileSync(file,'utf8')),expected);
   const q=await open(390,640);
   await q.waitForSelector('.node');
   await q.tap('#menu');
   const [chooser]=await Promise.all([q.waitForEvent('filechooser'),q.tap('#file-open')]);
   await chooser.setFiles(file);await q.waitForTimeout(350);
   assert.deepEqual(await state(q),{dot,engine:'circo',selectedNode:'check_east',note:first});
   await q.tap('[data-node-id="check_west"]');
   assert.equal((await state(q)).note,second);
   await q.context().close();
  });
  await p.context().close();
 }
})
