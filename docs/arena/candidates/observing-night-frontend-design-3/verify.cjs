// Run with "node verify.cjs" using an existing Playwright and Chrome installation.
// The static server uses an ephemeral loopback port and closes with the browser.
const {run} = require('./preview.cjs');
const assert=require('node:assert/strict');
const sample=require('./night.json');
const sizes=[[1440,900],[390,640],[320,480]];
const errors=[];
async function launch(browser,url,[width,height]) {
  const touch=width<900;
  const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch});
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(6000);
  const el=s=>page.locator(s);
  async function action(where) {
    const locator=typeof where ==='string'?el(where):where;
    if (touch) await locator.tap();
    else await locator.click();
  }
  const ids=()=>el('li:visible .id').allTextContents();
  const pick=async id=>{
    const row=el('.selectTarget').filter({has:page.getByText(id,{exact:true}).and(el('.id'))});
    await action(row);
    assert.equal(await el('#catalog').textContent(),id);
  };
  async function layout() {
    const result=await page.evaluate(()=>({
      width:document.documentElement.scrollWidth,
      overflow:[...document.querySelectorAll('button, .facts, .caption, .actions, .nav')].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.outerHTML.slice(0,125)),
      clipped:[...document.querySelectorAll('button')].filter(el=>el.offsetWidth).some(el=>el.getBoundingClientRect().right>innerWidth+1)
    }));
    assert.deepEqual(result,{width,overflow:[],clipped:false});
  }
  async function download() {
    const [file]=await Promise.all([page.waitForEvent('download'),action('#saveFile')]);
    assert.ok(file.suggestedFilename().endsWith('.json'));
    const chunks=[];
    for await(const b of await file.createReadStream()) chunks.push(b);
    return Buffer.concat(chunks);
  }
  async function open(bytes) {
    const [picker]=await Promise.all([page.waitForEvent('filechooser'),action('#openFile')]);
    await picker.setFiles({name:'observing-night.json',mimeType:'application/json',buffer:bytes});
    await page.waitForFunction(()=>document.querySelector('#announcement').textContent.startsWith('Opened'));
  }
  async function reload() {
    await page.reload();
    await el('article').waitFor();
    await layout();
  }
  await page.goto(url);
  await el('article').waitFor();
  await layout();
  return {page,action,el,ids,layout,pick,reload,download,open,touch};
}
async function exercise(browser,url,size,otherSize) {
  const {page,action,el,ids,layout,pick,reload,download,touch}=await launch(browser,url,size);
  const expected=structuredClone(sample);
  const target=id=>expected.targets.find(t=>t.id===id);
  const order=()=>expected.targets.map(t=>t.id);
  const filter=term=>el('#filter').fill(term);
  const next=()=>el('.upcoming .id').textContent();
  const initial=order();
  assert.deepEqual(await ids(),initial);
  assert.equal(await next(),'M 45');
  assert.ok(await el('#sample').isVisible());
  assert.deepEqual(JSON.parse(await download()),sample);
  await filter('dOuBlE');
  assert.deepEqual(await ids(),['NGC 869','NGC 884']);
  await pick('NGC 884');
  assert.equal(await el('#note').inputValue(),target('NGC 884').note);
  assert.match(await el('#upNext').textContent(),/M 45/);
  const newNote='  East group\nStars – red, blue ✦\n\nCheck again.  ';
  await el('#note').fill(newNote);
  target('NGC 884').note=newNote;
  await action('.actions .skipped');
  target('NGC 884').status='skipped';
  await layout();
  await pick('NGC 869');
  assert.equal(await el('#note').inputValue(),target('NGC 869').note);
  await action('.actions .observed');
  target('NGC 869').status='observed';
  await layout();
  assert.deepEqual(JSON.parse(await download()),expected);
  await reload();
  assert.deepEqual(await ids(),initial);
  await pick('NGC 869');
  await action('.actions .undo');
  await pick('NGC 884');
  assert.equal(await el('#note').inputValue(),newNote);
  await action('.actions .undo');
  for(const key of ['NGC 869','NGC 884']) target(key).status='planned';
  await filter('ngc884');
  assert.deepEqual(await ids(),['NGC 884']);
  const mover=page.getByRole('button',{name:'Move NGC 884 up',exact:true});
  if (touch) {
    for(let i=0;i<4;i++) await mover.tap();
  } else {
    await el('li:visible .selectTarget').focus();
    await page.keyboard.press('Tab');
    for(let i=0;i<4;i++) {
      assert.ok(await mover.evaluate(b=>b.matches(':focus-visible')));
      await page.keyboard.press(i%2?'Space':'Enter');
    }
  }
  expected.targets.unshift(expected.targets.splice(4,1)[0]);
  assert.equal(await next(),'NGC 884');
  assert.equal(await el('#note').inputValue(),newNote);
  assert.deepEqual(JSON.parse(await download()),expected);
  await reload();
  assert.deepEqual(await ids(),order());
  assert.equal(await el('#catalog').textContent(),'NGC 884');
  await action('.actions .observed');
  target('NGC 884').status='observed';
  assert.deepEqual(await ids(),order());
  assert.equal(await next(),'M 45');
  await action('#upNext button');
  assert.equal(await el('#catalog').textContent(),'M 45');
  await action('.actions .skipped');
  target('M 45').status='skipped';
  assert.equal(await next(),'NGC 869');
  await layout();
  await filter("orion's sword");
  assert.deepEqual(await ids(),['M 42','M 43']);
  await pick('M 43');
  target('M 43').note='Second object\nnow verified.';
  await el('#note').fill(target('M 43').note);
  await el('#place').selectOption({index:2});
  expected.targets.splice(2,0,expected.targets.splice(5,1)[0]);
  assert.equal(await next(),'M 43');
  await action('.actions .skipped');
  target('M 43').status='skipped';
  assert.equal(await next(),'NGC 869');
  assert.match(await el('#upNext').textContent(),/NGC 869/);
  await layout();
  if(process.env.SHOTS) await page.screenshot({path:'result-'+size[0]+'.jpg',quality:90,fullPage:true});
  const bytes=await download();
  assert.deepEqual(JSON.parse(bytes),expected);
  const receiver=await launch(browser,url,otherSize);
  assert.deepEqual(await receiver.ids(),initial);
  await receiver.open(bytes);
  assert.deepEqual(await receiver.ids(),order());
  assert.deepEqual(JSON.parse(await receiver.download()),expected);
  await receiver.reload();
  assert.deepEqual(JSON.parse(await receiver.download()),expected);
  await receiver.pick('M 43');
  assert.equal(await receiver.el('#note').inputValue(),target('M 43').note);
  await receiver.action('.actions .undo');
  target('M 43').status='planned';
  assert.equal(await receiver.el('.upcoming .id').textContent(),'M 43');
  await receiver.action('.actions .observed');
  target('M 43').status='observed';
  await receiver.reload();
  assert.deepEqual(JSON.parse(await receiver.download()),expected);
  await receiver.page.close();
  await action('#upNext button');
  assert.deepEqual(await ids(),order());
  await filter('zero matches');
  assert.ok(await el('#empty').isVisible());
  await action('#clear');
  for(const t of expected.targets.filter(t=>t.status==='planned')) {
    assert.equal(await next(),t.id);
    await pick(t.id);
    await layout();
    await action('.actions .observed');
    t.status='observed';
  }
  target('M 43').status='skipped';
  await layout();
  assert.equal(await el('#upNext').textContent(),'All targets logged');
  assert.deepEqual(JSON.parse(await download()),expected);
  await reload();
  assert.equal(await el('#upNext').textContent(),'All targets logged');
  await pick('M 1');
  await action('.actions .undo');
  assert.equal(await next(),'M 1');
  assert.equal(errors.length,0,errors.join('\n'));
  // Move an already logged object and make sure the global next target survives.
  const down=page.getByRole('button',{name:'Move NGC 884 down',exact:true});
  if (touch) await down.tap();
  else {
    await down.focus();
    await page.keyboard.press('Enter');
  }
  expected.targets.splice(1,0,expected.targets.shift());
  target('M 1').status='planned';
  assert.deepEqual(await ids(),order());
  assert.equal(await next(),'M 1');
  await reload();
  assert.deepEqual(JSON.parse(await download()),expected);
  await page.close();
  console.log(size.join('x'),touch?'touch':'mouse and keyboard','→',otherSize.join('x'),'passed');
}
run(async(browser,url)=>{
  await Promise.all(sizes.map((size,i)=>exercise(browser,url,size,sizes[(i+1)%sizes.length])));
}).catch(e=>{console.error(e);process.exitCode=1});

