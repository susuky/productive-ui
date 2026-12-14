const assert=require('node:assert/strict'), fs=require('fs');
const run=require('./runtime.cjs');
const label=id=>'g.node[aria-label*="'+id+'"]';
const input=fs.readFileSync('input/dependencies.dot','utf8');
const east='East\nstage 2\n本週 <code>& "review"';
const west='West\n拆分 ✅';
const savedDir='output/'+process.argv[2];
fs.mkdirSync(savedDir,{recursive:true});
function log(...args){console.log(new Date().toISOString(),...args)}
const waitRender=async p=>{await p.waitForFunction(()=>window.GraphvizOnline&&document.querySelector('#review g.node')&&!document.querySelector('#review.working'));await p.waitForTimeout(180)};
const content=async p=>p.evaluate(()=>GraphvizOnline.editor.getValue());
const state=async p=>p.evaluate(()=>({id:document.querySelector('#node-id').textContent||document.querySelector('#selected').textContent,note:document.querySelector('#note').value,engine:document.querySelector('#engine select').value,dot:GraphvizOnline.editor.getValue()}));
const setSource=async(p,dot)=>{await p.evaluate(dot=>GraphvizOnline.editor.session.setValueAndRenderGraphImmediately(dot),dot);await p.waitForTimeout(200)};
async function options(t){if(t.phone&&!await t.p.locator('#options').isVisible())await t.hit('#menu')}
async function closeOptions(t){if(t.phone&&await t.p.locator('#options').isVisible())await t.hit('#menu')}
async function select(t,id,val){
  await options(t);
  await t.p.selectOption('#'+id+' select',val);
  await closeOptions(t);await t.p.waitForTimeout(230);
}
async function getFile(t,selector,tag){
  await options(t);
  const [dl]=await Promise.all([t.p.waitForEvent('download'),t.hit(selector)]);
  const dest=savedDir+'/'+tag+'-'+dl.suggestedFilename();
  await dl.saveAs(dest);
  log(t.width,'Downloaded',dest,fs.statSync(dest).size);
  return dest;
}
async function review(t,make){
  const {p,hit,width,phone,shot}=t;
  await waitRender(p);
  const size=await p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,navigator.maxTouchPoints,navigator.language]);
  log('CSS viewport, DPR, touchpoints, locale',size);
  assert.equal(size[0],width);
  assert.equal(await content(p),input);
  assert.equal(await p.locator('g.node').count(),5);
  assert.deepEqual(await p.locator('#outgoing code').allTextContents(),['check_east','check_west']);
  if(!phone) {
    await p.locator(label('check_east')).focus();await p.keyboard.press('Enter');
  }else await hit(label('check_east'));
  assert.equal((await state(p)).id,'check_east');
  assert.deepEqual(await p.locator('#incoming code').allTextContents(),['intake']);
  assert.deepEqual(await p.locator('#outgoing code').allTextContents(),['records']);
  await hit('#note'); await p.keyboard.insertText(east);
  await hit(label('check_west'));
  assert.equal((await state(p)).note,'');
  await hit('#note');await p.keyboard.insertText(west);
  await hit(label('check_east'));
  assert.equal((await state(p)).note,east);
  log(width,'Independent Check notes, incoming and outgoing identities PASS');
  await hit('#outgoing button');
  assert.equal((await state(p)).id,'records');
  assert.deepEqual(await p.locator('#incoming code').allTextContents(),['check_east','check_west']);
  await hit('#incoming button:has-text("check_west")');
  assert.equal((await state(p)).note,west);
  const getMatrix=()=>p.locator('#review .svg-pan-zoom_viewport').getAttribute('transform');
  const before=await getMatrix();
  await hit('#plus'); await p.waitForTimeout(160);
  const zoomed=await getMatrix();assert.notEqual(before,zoomed);
  await hit('#toggle-btn');
  if(phone) {
    await hit('#editor .ace_content');
    await hit('#diagram-btn');
  }else {
    await p.waitForTimeout(140);
    await hit('#toggle-btn');
  }
  await p.waitForTimeout(280);
  if(phone) assert.equal(await getMatrix(),zoomed);
  assert.equal((await state(p)).id,'check_west');
  await hit('#fit');await p.waitForTimeout(150);
  log(width,'Navigate both directions, zoom, DOT switch and return PASS');
  await select(t,'engine','circo');
  const expected={id:'check_west',engine:'circo',dot:input,note:west};
  assert.deepEqual(await state(p),expected);
  await shot(process.argv[2]+'-circo');
  const path=await getFile(t,'#save',width);
  assert.deepEqual(JSON.parse(fs.readFileSync(path)),{dot:input,engine:'circo',selected:'check_west',notes:{check_east:east,check_west:west}});
  await hit('#share');
  const url=await p.inputValue('#shareurl');
  assert.match(url,/\?[^#]*compressed=/);assert.match(url,/#review=/);
  await hit('#copy');await p.waitForTimeout(100);
  log(width,'Clipboard result',await p.innerText('#copy-message'));
  await shot(process.argv[2]+'-share');
  await hit('#include');
  const graphOnly=await p.inputValue('#shareurl');
  assert.equal(new URL(graphOnly).hash,'');
  await hit('#share-dialog .close');
  const bookmark=p.url();
  await p.reload(); await waitRender(p);
  assert.deepEqual(await state(p),expected);
  log(width,'Same URL reload PASS');
  for(const [mode,uri] of [['Share',url],['File',undefined],['Bookmark',bookmark]]){
    const b=await make(phone?1440:390,phone?900:640,uri);
    await waitRender(b.p);
    if(mode==='File'){
      await options(b);
      const [chooser]=await Promise.all([b.p.waitForEvent('filechooser'),b.hit('#open')]);
      await chooser.setFiles(path);await b.p.waitForTimeout(350);
    }
    assert.deepEqual(await state(b.p),expected);
    await b.hit(label('check_east'));
    assert.equal((await state(b.p)).note,east);
    log(width,mode,'reopened in fresh',b.width,'context with both notes, selection, engine and DOT PASS');
    await b.ctx.close();
  }
  await options(t);await hit('#examples');await hit('#original');
  await p.waitForTimeout(350);
  assert.match(await content(p),/subgraph cluster_0/);
  assert.equal(await p.locator('#review g.node').count(),10);
  await p.goBack();await p.waitForTimeout(300);
  assert.deepEqual(await state(p),expected);
  log(width,'Original example and Back PASS');
}
async function formats(t){
  const {p,hit,width}=t;
  await waitRender(p);
  await hit(label('check_west'));await p.fill('#note',west);
  for (const value of ['svg','png','json','xdot','plain','ps','svg']){
    await select(t,'format',value);
    const path=await getFile(t,'#download',width);
    assert.equal(path.split('.').at(-1),value);
    const data=fs.readFileSync(path);
    if(value==='png')assert.equal(data.toString('ascii',1,4),'PNG');
    else {
      const body=data.toString('utf8');
      assert.match(body,({svg:/<svg/,json:/"objects"/,xdot:/xdotversion/,plain:/graph /,ps:/^%!PS/})[value]);
      assert(!body.includes('is-selected')&&!body.includes('note-dot'));
      if(value!=='svg')assert.equal(await p.locator('#text').textContent(),body);
    }
    assert.equal((await state(p)).note,west);
  }
  await options(t);await hit('#raw input');await closeOptions(t);await p.waitForTimeout(200);
  assert.match(await p.innerText('#text'),/<svg/);
  await getFile(t,'#download',width+'-raw');
  await hit('#return');await waitRender(p);
  assert.equal((await state(p)).id,'check_west');
  assert.equal((await state(p)).note,west);
  log(width,'Six native formats, raw SVG and return to state PASS');
}
async function ace(t){
  const {p,hit,width,phone,shot}=t;
  await waitRender(p);
  await hit(label('check_east'));await p.fill('#note',east);
  if(phone)await hit('#toggle-btn');
  await hit('#editor .ace_content');
  await p.keyboard.press('Control+End');
  await p.keyboard.insertText(' // modified');
  await p.waitForTimeout(520);
  assert.match(await content(p),/modified$/);
  if(phone)await hit('[data-command=undo]');else await p.keyboard.press('Control+z');
  await p.waitForTimeout(540);
  assert.equal(await content(p),input);
  if(phone)await hit('[data-command=find]');else await p.keyboard.press('Control+f');
  await p.locator('.ace_search_field').first().waitFor({state:'visible'});
  await p.locator('.ace_search_field').first().fill('check_west');
  await p.keyboard.press('Enter');
  await shot(process.argv[2]+'-search');
  assert.equal(await p.evaluate(()=>GraphvizOnline.editor.getSelectedText()),'check_west');
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>document.activeElement.classList.contains('ace_text-input'));
  if(phone)await hit('[data-command=showSettingsMenu]');else await p.keyboard.press('Control+,');
  await p.locator('#ace_settingsmenu').waitFor({state:'visible'});
  await shot(process.argv[2]+'-settings');
  const choices=await p.locator('#ace_settingsmenu select').evaluateAll(all=>all.map(el=>[el.id,el.options.length]));
  log(width,'Ace options',choices);
  await p.locator('#ace_settingsmenu select[id="-theme"]').selectOption('ace/theme/monokai');
  if(phone)await hit('.ace_closeButton');else await p.keyboard.press('Escape');
  await p.waitForTimeout(350);
  assert.equal(await p.evaluate(()=>GraphvizOnline.editor.getTheme()),'ace/theme/monokai');
  if(phone)await hit('#diagram-btn');
  assert.equal((await state(p)).note,east);
  log(width,'Ace edits, native undo, Find and settings theme change PASS');
}
async function custom(t){
  const {p,hit,width,shot}=t;
  await waitRender(p);
  const graph='digraph R {subgraph cluster_a { "a:1" [label="Same"]; "node->2" [label="Same"] } "a:1":ne -> "node->2" -> "a:1"; "a:1" -> "a:1"; "a:1" -> "node->2"; "δ" -> "a:1"; "__proto__";}';
  await setSource(p,graph);await waitRender(p);
  await hit('g.node[aria-label*="a:1"]');
  assert.equal((await state(p)).id,'a:1');
  assert.equal(await p.locator('#incoming button').count(),3);
  assert.equal(await p.locator('#outgoing button').count(),3);
  await p.fill('#note',west);
  await setSource(p,graph.replace('Same','Renamed'));
  assert.equal((await state(p)).note,west);
  await setSource(p,'digraph { a ->'); await p.locator('#error').waitFor({state:'visible'});
  log(width,'Intentional syntax error',await p.innerText('#error'));
  await shot(process.argv[2]+'-syntax');
  await setSource(p,graph);
  assert.equal((await state(p)).note,west);
  await setSource(p,'digraph R {a -> b}');
  assert.equal((await state(p)).note,'');
  await hit('#notes');assert.match(await p.innerText('#results'),/Removed from DOT/);await hit('#list .close');
  await setSource(p,graph);assert.equal((await state(p)).note,west);
  log(width,'Ports, quoted IDs, loops, parallel edges, label change, syntax recovery and orphan note PASS');
}
run(async(make,url)=>{
  let failed=0;
  for (const [w,h] of [[1440,900],[390,640],[320,480]]){
    for(const test of [review,ace,formats,custom]){
      if(process.argv[3]&&!process.argv[3].split(',').includes(test.name))continue;
      const t=await make(w,h);
      try{await test(t,make)}
      catch(e){failed++;log('FAIL',w,test.name,e.stack);await t.shot(process.argv[2]+'-failed-'+test.name)}
      finally{await t.ctx.close()}
    }
  }
  log('Failed scenarios',failed);
  if(failed)process.exitCode=1;
});
