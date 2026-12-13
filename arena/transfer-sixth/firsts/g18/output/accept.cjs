const test=require('./harness.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
const pass=process.argv[2], folder='output/check-'+pass;
fs.mkdirSync(folder);
const out=name=>folder+'/'+name;
const original=fs.readFileSync('input/dependencies.dot','utf8');
const east='East – gate α\nLine two 🟣, # & +\n調整時程', west='West\nRelease pending.';
async function verify(w,h,p,open){
 const L=s=>p.locator(s),press=key=>p.keyboard.press(key), tap=s=>p.act(s),wait=t=>p.waitForTimeout(t);
 const shot=name=>p.screenshot({path:out(w+'-'+name+'.png')});
 const chosen=()=>L('#node-id').innerText(), tr=()=>L('.svg-pan-zoom_viewport').getAttribute('transform');
 const mobile=w<600, node=id=>'g.node[data-id="'+id+'"]';
 const set=async(s,v)=>{if(mobile){await tap('#more');await tap(s)}await L(s).selectOption(v);await wait(380)};
 const inspect=async(id,text)=>{assert.equal(await chosen(),id);assert.equal(await L('#note').inputValue(),text);assert.equal(await L(node(id)).getAttribute('aria-pressed'),'true')};
 const write=async text=>{await tap('#note');await p.keyboard.insertText(text);assert.equal(await L('#note').inputValue(),text)};
 const read=()=>p.evaluate(()=>GraphvizOnline.editor.getValue());
 const report=await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,!!navigator.maxTouchPoints]);
 assert.deepEqual(report,[w,h,w,mobile]);assert.equal(await read(),original);await wait(200);await shot('home');
 await inspect('records','');assert.deepEqual(await L('#incoming code').allTextContents(),['check_east','check_west']);assert.deepEqual(await L('#outgoing code').allTextContents(),['publish']);
 await tap(node('check_east'));await inspect('check_east','');assert.deepEqual(await L('#incoming code').allTextContents(),['intake']);assert.deepEqual(await L('#outgoing code').allTextContents(),['records']);await write(east);await shot('east');
 await tap(node('check_west'));await inspect('check_west','');await write(west);
 await tap('#outgoing button');await inspect('records','');await tap('#incoming button:first-child');await inspect('check_east',east);
 await tap('#node-select');if(!mobile)await press('Escape');await L('#node-select').selectOption('check_west');await inspect('check_west',west);
 console.log(w,'directed relationships, duplicate labels and multiline notes OK');
 await shot('west');
 await tap('#zoom-in');await wait(120);const before=await tr();const rect=await L('#review').boundingBox();
 if(mobile){
  const client=await p.context().newCDPSession(p);
  const touch=(type,x,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:Math.round(x),y:Math.round(y)}]});
  await touch('touchStart',rect.x+42,rect.y+14);for(let n=1;n<9;n++)await touch('touchMove',rect.x+42+n*4,rect.y+14+n*2);await touch('touchEnd');await client.detach()
 }else{
  await p.mouse.move(rect.x+55,rect.y+55);await p.mouse.down();await p.mouse.move(rect.x+105,rect.y+80,{steps:6});await p.mouse.up();
 }
 await wait(200);const moved=await tr();console.log(w,'pan',before,moved);assert.notEqual(before,moved);await tap('#dot');await wait(160);await shot('dot');assert.equal(await read(),original);
 const editorPosition=()=>p.evaluate(()=>[GraphvizOnline.editor.getCursorPosition(),GraphvizOnline.editor.getSession().getScrollTop()]);
 await tap('#editor .ace_content');await press('Control+End');await press('ArrowLeft');const pos=await editorPosition();
 await tap(mobile?'#toggle-btn':'#split');await wait(100);assert.equal(await tr(),moved);await inspect('check_west',west);
 await tap('#dot');await wait(100);assert.deepEqual(await editorPosition(),pos);await press('Escape');await tap(mobile?'#toggle-btn':'#split');await tap('#zoom-fit');await wait(150);
 console.log(w,'pan and caret across DOT OK',pos);
 await set('#engine select','neato');await inspect('check_west',west);await shot('neato');
 if(mobile)await tap('#more');
 const saving=p.waitForEvent('download');await tap('#save-review');const file=await saving;
 const filePath=out(w+'-'+file.suggestedFilename());await file.saveAs(filePath);
 const data=JSON.parse(fs.readFileSync(filePath,'utf8'));assert.equal(data.dot,original);assert.deepEqual(data.notes,{check_east:east,check_west:west});assert.equal(data.selected,'check_west');assert.equal(data.engine,'neato');
 await tap('#share');await shot('share');const link=await L('#shareurl').inputValue();
 const u=new URL(link);assert.ok(u.searchParams.get('compressed'));assert.equal(u.searchParams.get('engine'),'neato');
 fs.writeFileSync(out(w+'-link.txt'),link);
 await tap('#copy-link');await wait(150);console.log(w,'copy response',await L('#copy-link').innerText());await tap('#close-share');
 await p.reload();await p.waitForSelector(node('check_west'));await inspect('check_west',west);assert.equal(await L('#engine select').inputValue(),'neato');
 for(const useFile of [false,true]){
  const alt=useFile ? await open(w,h) : await open(w,h,link);
  if(useFile){
   if(mobile)await alt.act('#more');
   const choose=alt.waitForEvent('filechooser');await alt.act('#open-review');await (await choose).setFiles(filePath);await alt.waitForTimeout(500);
  }
  assert.equal(await alt.evaluate(()=>GraphvizOnline.editor.getValue()),original);assert.equal(await alt.locator('#engine select').inputValue(),'neato');
  assert.equal(await alt.locator('#node-id').innerText(),'check_west');assert.equal(await alt.locator('#note').inputValue(),west);
  await alt.screenshot({path:out(w+'-restore-'+(useFile?'file':'link')+'.png')});
  await alt.act(node('check_east'));assert.equal(await alt.locator('#note').inputValue(),east);
  if(useFile){
   if(mobile)await alt.act('#more');const input=alt.waitForEvent('filechooser');await alt.act('#open-review');await (await input).setFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{')});await alt.waitForTimeout(120);
   assert.match(await alt.locator('#notice').textContent(),/unchanged/);assert.equal(await alt.locator('#note').inputValue(),east);
   await alt.screenshot({path:out(w+'-invalid-file.png')});
  }
  await alt.context().close();
 }
 console.log(w,'reload, fresh-context compressed Share, JSON reopen and invalid-file recovery OK');
}
test(async(open,url)=>{
 let failed=0;
 for (const [w,h] of [[1440,900],[390,640],[320,480]]) {
  const p=await open(w,h);
  try {await verify(w,h,p,open)}
  catch(e){console.error(w,'FAILED',e);await p.screenshot({path:out(w+'-failure.png')});failed++}
  finally{await p.context().close()}
 }
 assert.equal(failed,0)
}).catch(e=>{console.error(e);process.exitCode=1})
