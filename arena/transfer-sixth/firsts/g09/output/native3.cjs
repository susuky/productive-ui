const run=require('./runner.cjs');
const tag=process.argv[2]||'native';
run(async({create,widths,url,assert,fs})=>{
 for(const [w,h] of widths) {
  const p=await create(w,h),click=p.tapOrClick;
  const src=()=>p.evaluate(()=>GraphvizOnline.editor.getValue());
  const original=await src();
  await click('[data-mode=dot]');
  await p.locator('#editor .ace_content')[w<700?'tap':'click']({position:{x:30,y:30}});
  await p.keyboard.press('Control+End');
  await p.keyboard.insertText(' // testing');
  assert.equal(await src(),original+' // testing');
  const before=await p.evaluate(()=>GraphvizOnline.editor.getCursorPosition());
  await click('[data-mode=diagram]'); await click('[data-mode=dot]');
  const after=await p.evaluate(()=>GraphvizOnline.editor.getCursorPosition());assert.deepEqual(before,after);
  if (w===1440)await p.keyboard.press('Control+z');else await click('#undo');
  assert.equal(await src(),original);
  await click('#redo');assert.equal(await src(),original+' // testing');
  await click('#undo');assert.equal(await src(),original);
  if(w===1440)await p.keyboard.press('Control+f');else await click('#search');
  await p.locator('.ace_search_field').first().fill('check_east');await p.keyboard.press('Enter');
  await p.shot(tag+'-search');
  assert.equal(await p.evaluate(()=>GraphvizOnline.editor.getSelectedText()),'check_east');
  await click('.ace_search .ace_searchbtn_close');
  if(w===1440)await p.keyboard.press('Control+,');else await click('#settings');
  await p.waitForSelector('#ace_settingsmenu');
  await p.shot(tag+'-settings');
  assert(await p.locator('.ace_optionsMenuEntry').count()>20);
  await p.locator('#-theme').selectOption('ace/theme/twilight');
  await p.waitForFunction(()=>GraphvizOnline.editor.getTheme()==='ace/theme/twilight');
  await click('#closeSettings');
  await click('[data-mode=diagram]');
  for(const format of ['png','json','xdot','plain','ps','svg']) {
    if(w<700)await click('#export');
    await p.locator('#format select').selectOption(format);
    await p.waitForSelector('#download[href]');
    if(format==='png')await p.waitForSelector('#text img');
    else if(format!=='svg')assert((await p.locator('#text').textContent()).includes('intake'));
    if(format==='svg'){
      await click('#raw input');assert((await p.locator('#text').textContent()).includes('<svg'));
      await click('#raw input');
    }
    const [dl]=await Promise.all([p.waitForEvent('download'),click('#download')]);
    assert.equal(dl.suggestedFilename(),'graphviz.'+format);
    const saved=await dl.path();
    assert(fs.statSync(saved).size>100);
    console.log('Downloaded',format,fs.statSync(saved).size);
    if(format==='svg')assert(!fs.readFileSync(saved,'utf8').includes('selected'));
  }
  await p.waitForSelector('g.node');
  await p.evaluate(()=>GraphvizOnline.editor.setValue('digraph {bad->;}',-1));
  await p.waitForSelector('#error');console.log('Expected DOT syntax error',await p.locator('#error').textContent());
  await p.evaluate(s=>GraphvizOnline.editor.setValue(s,-1),original);
  await p.waitForSelector('#error',{state:'hidden'});
  await p.context().close();
  console.log('PASS '+w+' native Ace cursor, keyboard, undo, redo, search and settings, native formats, error recovery');
 }
})
