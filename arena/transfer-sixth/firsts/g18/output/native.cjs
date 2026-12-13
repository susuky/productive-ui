const test=require('./harness.cjs'), assert=require("node:assert/strict"),fs=require('node:fs');
const n=process.argv[2], dir='output/native-'+n; fs.mkdirSync(dir);
const sample=fs.readFileSync('input/dependencies.dot','utf8');
const variant='digraph "Team" { subgraph cluster_A { "client.a" [label="Worker"]; "b 2" [label="Worker"]; } "service A" -> {"client.a" "b 2"} -> "cache" -> "final"; "service A"->"client.a"; "client.a" -> "client.a"; "client.a" -> "cache"; }';
test(async(open,url)=>{
 let fails=0;
 async function run(name,fn,wh=[1440,900],href=url){
  const p=await open(...wh,href);const l=s=>p.locator(s), act=s=>p.act(s), press=s=>p.keyboard.press(s);
  const shot=s=>p.screenshot({path:dir+'/'+name+'-'+s+'.png'});
  const read=()=>p.evaluate(()=>GraphvizOnline.editor.getValue());
  const type=async text=>{await act('#editor .ace_content');await press('Control+a');await p.keyboard.insertText(text);await p.waitForTimeout(600)};
  try{await fn({p,l,act,press,shot,read,type});console.log(name,'PASS')}
  catch(e){console.log(name,'FAIL',e);fails++;await shot('error')}
  finally{await p.context().close()}
 }
 await run('downloads',async({p,l,act,shot})=>{
  await act('g.node[data-id=check_west]');await l('#note').fill('INTERNAL NOTE\nPrivate context');
  for(const f of ['svg','png','json','xdot','plain','ps','svg']){
   await l('#format select').selectOption(f);
   await p.waitForSelector('#download[href][download="graphviz.'+f+'"]');
   const dl=p.waitForEvent('download');await act('#download');const file=await dl;
   assert.equal(file.suggestedFilename(),'graphviz.'+f);
   await file.saveAs(dir+'/'+file.suggestedFilename());
   console.log('download',file.suggestedFilename());
   assert.equal(await l('#note').inputValue(),'INTERNAL NOTE\nPrivate context');
  }
  await act('#raw input');await p.waitForSelector('#review #text');assert.match(await l('#text').textContent(),/^<svg/);await shot('raw');await act('#raw input');await p.waitForSelector('#review svg');assert.equal(await l('#node-id').innerText(),'check_west');
 });
 await run('ace',async({p,l,act,press,read,type,shot})=>{
  await act('#editor .ace_content');await press('Control+End');await press('ArrowLeft');await press('Backspace');await p.waitForSelector('#review.error');await shot('invalid');
  await press('Control+z');await p.waitForSelector('#review:not(.error) svg');assert.equal(await read(),sample);
  await act('#editor .ace_content');await press('Control+f');await l('.ace_search_field').first().fill('check_west');await press('Enter');assert.equal(await p.evaluate(()=>GraphvizOnline.editor.getSelectedText()),'check_west');
  await press('Escape');await p.waitForTimeout(160);await act('#editor .ace_content');await press('Control+,');await p.waitForSelector('#ace_settingsmenu');await l('#ace_settingsmenu select').nth(1).selectOption({label:'Monokai'});await p.waitForTimeout(240);assert.equal(await p.evaluate(()=>GraphvizOnline.editor.getTheme()),'ace/theme/monokai');await shot('settings');await press('Escape');
  await type(variant);assert.equal(await read(),variant);
  await act('g.node[data-id="client.a"]');assert.equal(await l('#node-id').innerText(),'client.a');assert.equal(await l('#in-count').textContent(),'2');assert.equal(await l('#out-count').textContent(),'2');await shot('quoted');
  await l('#note').fill('retain with label change');
  await type(variant.replace('Worker','Queue'));assert.equal(await l('#label').innerText(),'Queue');assert.equal(await l('#note').inputValue(),'retain with label change');
  await act('#dot');await act('#undo');await p.waitForTimeout(500);assert.equal(await read(),variant);await act('#redo');assert.equal(await read(),variant.replace('Worker','Queue'));
 });
 for(const [w,h] of [[390,640],[320,480]])await run('mobile'+w,async({p,l,act,press,read,type,shot})=>{
  await act('#dot');await act('#settings');await p.waitForSelector('#ace_settingsmenu .finish');await shot('settings');
  await l('#ace_settingsmenu select').nth(1).selectOption({label:'Monokai'});await p.waitForTimeout(180);assert.equal(await p.evaluate(()=>GraphvizOnline.editor.getTheme()),'ace/theme/monokai');
  await act('#ace_settingsmenu .finish');await p.waitForSelector('#ace_settingsmenu',{state:'hidden'});
  await act('#search');await p.waitForSelector('.ace_search_field');await shot('search');await act('.ace_search .ace_searchbtn_close');await type(variant);
  assert.equal(await read(),variant);await act('#toggle-btn');await act('g.node[data-id="client.a"]');assert.equal(await l('#node-id').innerText(),'client.a');await shot('quoted');await act('#dot');await act('#undo');await p.waitForTimeout(360);assert.equal(await read(),sample);
  await act('#toggle-btn');await act('#more');await act('#format select');await l('#format select').selectOption('png');await p.waitForSelector('#review img');
  await act('#more');const dl=p.waitForEvent('download');await act('#download');await (await dl).saveAs(dir+'/phone-'+w+'.png');
 },[w,h]);
 await run('engines',async({p,l,act,read,shot})=>{
  const splitter=await l('#splitter').boundingBox();await p.mouse.move(splitter.x+2,splitter.y+80);await p.mouse.down();await p.mouse.move(495,200,{steps:6});await p.mouse.up();assert.equal((await l('#splitter').boundingBox()).x,495);await l('#splitter').dblclick();
  await l('#examples select').selectOption('process');await p.waitForSelector('g.node[data-id=start]');assert.match(await read(),/cluster_0/);assert.equal(await l('#in-count').innerText(),'0');assert.equal(await l('#out-count').innerText(),'2');await shot('original');
  for(const e of ['circo','neato','fdp','sfdp','twopi','osage','patchwork','nop','nop2','dot']){
   await l('#engine select').selectOption(e);await p.waitForTimeout(320);
   console.log('engine',e,await l('#review').getAttribute('class'),await l('#summary').innerText(),await l('#error').textContent());assert.equal(await l('#review.error').count(),0);
  }
  await l('#examples select').selectOption('dependencies');await p.waitForSelector('g.node[data-id=records]');assert.equal(await read(),sample);
  await l('g.node[data-id=intake]').focus();await p.keyboard.press('Enter');assert.equal(await l('#node-id').innerText(),'intake');assert.equal(await l('#out-count').innerText(),'2');
 });
 await run('legacy',async({p,l,act,read,shot})=>{
  assert.equal(await read(),sample);assert.equal(await l('#engine select').inputValue(),'neato');await p.waitForSelector('#text');assert.match(await l('#text').innerText(),/^graph /);
  await p.goto(url+'?presentation=editable,hide-options,show-download#'+encodeURIComponent(variant));await p.waitForSelector('#review svg');await shot('presentation');assert.equal(await read(),variant);assert.equal(await l('#download').isVisible(),true);assert.equal(await l('#engine').isVisible(),false);
  await p.goto(url+'?raw='+encodeURIComponent(variant));await p.waitForSelector('#review svg');assert.equal(await read(),variant);
 },[1440,900],url+'?engine=neato&format=plain&url='+encodeURIComponent(url+'dependencies.dot'));
 assert.equal(fails,0)
}).catch(e=>{console.error(e);process.exitCode=1})
