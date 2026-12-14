const {chromium}=require('playwright');
const http=require('node:http'), fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const dir=path.resolve(process.argv[2]||'output/check');
fs.mkdirSync(dir,{recursive:true});
const file=name=>path.join(dir,name);
const original=JSON.parse(fs.readFileSync('input/show.json','utf8'));
const log=data=>{const line=JSON.stringify({utc:new Date().toISOString(),...data});fs.appendFileSync(file('log.ndjson'),line+'\n');console.log(line)};
const server=http.createServer((req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname.replace(/^\/rehearsal\/show\//,'')||'index.html';
  if(!['index.html','desk.css','desk.js','show.json'].includes(name)){res.writeHead(404);res.end();return}
  const type={'.html':'text/html; charset=UTF-8','.css':'text/css','.js':'application/javascript','.json':'application/json'}[path.extname(name)];
  res.setHeader('content-type',type);
  res.end(fs.readFileSync('site/'+name));
});
const errors=[],blocked=[];
let browser,origin,url;
const state=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('desk:/rehearsal/show/')));
const shot=(p,name)=>p.screenshot({path:file(name+'.png')});
const key=(p,key)=>p.keyboard.press(key);
const enter=p=>key(p,'Enter');
const replace=async(p,value)=>{await key(p,'Control+a');await p.keyboard.insertText(value)};
async function context(width,height){
  const mobile=width<600;
  const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:'en-US',deviceScaleFactor:1,acceptDownloads:true});
  await context.route('**/*',route=>{
    if(new URL(route.request().url()).origin===origin)return route.continue();
    blocked.push(route.request().url()); return route.abort();
  });
  await context.addInitScript(()=>{
    window.inputs=[];
    for(const name of ['keydown','pointerdown','touchstart'])document.addEventListener(name,event=>{
      if(event.isTrusted)window.inputs.push([name,event.key||event.pointerType||'',event.target.closest('button,input,select,textarea')?.id||'']);
    },true);
  });
  context.on('page',page=>{
    page.setDefaultTimeout(3200);
    page.on('pageerror',err=>errors.push(String(err)));
    page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
  });
  return context;
}
async function visit(ctx){
  const page=await ctx.newPage();
  await page.goto(url);
  await page.waitForSelector('main:not([hidden])');
  const measured=await page.evaluate(()=>({
    css:[innerWidth,innerHeight],visual:[visualViewport.width,visualViewport.height],scale:visualViewport.scale,
    dpr:devicePixelRatio,touch:navigator.maxTouchPoints,language:navigator.language,
    scrollWidth:document.documentElement.scrollWidth,
    goBottom:document.querySelector('#go').getBoundingClientRect().bottom,
    firstFollowingBottom:document.querySelector('.preview')?.getBoundingClientRect().bottom
  }));
  log({measured});
  const {width,height}=page.viewportSize();
  assert.deepEqual(measured.css,[width,height]);
  assert.deepEqual(measured.visual,[width,height]);
  assert.equal(measured.scale,1);
  assert.equal(measured.dpr,1);
  assert.equal(measured.scrollWidth,width);
  assert.ok(measured.goBottom<=height);
  return page;
}
async function focus(p,sel,back=false){
  for(let i=0;i<70;i++){
    if(await p.evaluate(s=>document.activeElement.matches(s),sel))return;
    await key(p,back?'Shift+Tab':'Tab');
  }
  throw Error('Could not reach '+sel+' with keyboard. Focus: '+await p.evaluate(()=>document.activeElement.outerHTML.slice(0,150)));
}
async function activate(p,sel,back=false){await focus(p,sel,back);await enter(p)}
async function exportFile(p,type){
  const promise=p.waitForEvent('download');
  await activate(p,'button[data-op="'+type+'"]');
  const download=await promise;
  await download.saveAs(file('handoff.'+type));
}
async function open(p,source){
  await focus(p,'button[data-op="open"]');
  const dialog=p.waitForEvent('filechooser');
  await enter(p);
  await (await dialog).setFiles(source);
}
async function evidence(p,label){
  const inputs=await p.evaluate(()=>window.inputs);
  fs.writeFileSync(file(label+'-inputs.json'),JSON.stringify(inputs));
  const touches=inputs.filter(i=>i[0]==='touchstart').length;
  log({label,touches,keys:inputs.filter(i=>i[0]==='keydown').length});
  if(p.viewportSize().width<600)assert.ok(touches>=10);
}
async function desktop(){
  const c=await context(1440,900), p=await visit(c);
  try{
    assert.deepEqual(await state(p),original);
    await p.keyboard.down('g');await p.keyboard.down('g');await p.keyboard.up('g');
    assert.equal((await state(p)).nextCueId,'C-002');
    await focus(p,'#query'); await p.keyboard.type('g');
    assert.equal((await state(p)).nextCueId,'C-002');
    await replace(p,'LX 12.5');
    assert.equal(await p.locator('.cue-row').count(),1);
    await activate(p,'[data-jump="C-018"]');
    let s=await state(p);
    assert.equal(s.nextCueId,'C-018');assert.deepEqual(s.calledCueIds,['C-001']);
    assert.equal(await p.locator('#upcoming .badge').first().textContent(),'SND 12.5');
    await key(p,'g');assert.equal((await state(p)).nextCueId,'C-019');
    await key(p,'Control+z');assert.deepEqual(await state(p),s);
    log({passed:'Keyboard GO, repeat suppression, search, jump, following cue, hidden successor and Undo'});
    await activate(p,'#edit-active',true);
    await focus(p,'#trigger');await replace(p,'Morning, "now"');
    await key(p,'Tab');await replace(p,'Warm crossfade over 6 seconds');
    await key(p,'Tab');await replace(p,'Wait for 演員, "après"');
    await enter(p);await p.keyboard.type('go on green');
    await key(p,'Tab');await focus(p,'#position');await replace(p,'19');
    assert.deepEqual(await state(p),s);
    await activate(p,'#save');
    const revision=await state(p);
    assert.equal(revision.nextCueId,'C-018');assert.equal(revision.cues[18].id,'C-018');
    assert.equal(revision.cues[18].note,'Wait for 演員, "après"\ngo on green');
    assert.equal(revision.cues[18].trigger,'Morning, "now"');
    assert.equal(revision.cues[18].action,'Warm crossfade over 6 seconds');
    assert.deepEqual(revision.cues[17],original.cues[18]);
    assert.equal(await p.locator('#upcoming .badge').first().textContent(),'FLY 4');
    await key(p,'g');
    const saved=await state(p);
    assert.equal(saved.nextCueId,'C-020');
    assert.deepEqual(saved.calledCueIds,['C-001','C-018']);
    await exportFile(p,'json');await exportFile(p,'csv');
    assert.deepEqual(JSON.parse(fs.readFileSync(file('handoff.json'))),saved);
    execFileSync('python3',['-c',`import csv,json,sys
data=json.load(open(sys.argv[1]+'/handoff.json'))
rows=list(csv.DictReader(open(sys.argv[1]+'/handoff.csv',newline='',encoding='utf-8')))
assert rows==data['cues'] and len(rows)==24`,dir]);
    await evidence(p,'keys');
    await p.close();
    const reopened=await visit(c);
    assert.deepEqual(await state(reopened),saved);
    await activate(reopened,'#undo');
    assert.deepEqual(await state(reopened),revision);
    log({passed:'Save edit + move, filtered JSON and CSV parsed as 24 ordered cues, page close and reopen, Undo'});
    await c.close();
    const b=await context(1440,900), copy=await visit(b);
    assert.deepEqual(await state(copy),original);
    await open(copy,file('handoff.json'));
    await copy.waitForFunction(()=>document.querySelector('#next h3')?.textContent==='FLY 4');
    assert.deepEqual(await state(copy),saved);
    await activate(copy,'#undo');
    assert.deepEqual(await state(copy),revision);
    await key(copy,'g');assert.deepEqual(await state(copy),saved);
    await key(copy,'Control+z');await key(copy,'Control+z');
    assert.deepEqual(await state(copy),s);
    await key(copy,'Control+z');assert.equal((await state(copy)).nextCueId,'C-002');
    await focus(copy,'#query');await replace(copy,'C-001');
    await activate(copy,'[data-jump="C-001"]');
    const recalled=await state(copy);
    await key(copy,'g');await key(copy,'Control+z');assert.deepEqual(await state(copy),recalled);
    await focus(copy,'#query',true);await replace(copy,'C-024');
    await activate(copy,'[data-jump="C-024"]');
    await key(copy,'g');assert.equal((await state(copy)).nextCueId,null);assert.ok(await copy.locator('#go').isDisabled());
    await key(copy,'Control+z');assert.equal((await state(copy)).nextCueId,'C-024');
    const beforeError=await state(copy);
    await open(copy,{name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
    await copy.waitForSelector('#notice:not([hidden])');
    assert.deepEqual(await state(copy),beforeError);
    log({passed:'Fresh context handoff, Undo, GO, deeper Undo, repeated cue, final cue, invalid JSON preserves state'});
    await b.close();
  }catch(e){if(!p.isClosed())await shot(p,'desktop-failure');throw e}
}

async function touch(p,selector){
  const loc=p.locator(selector);
  await loc.waitFor({state:'visible'});
  const hit=await loc.evaluate(el=>{
    const b=el.getBoundingClientRect(), x=b.x+b.width/2,y=b.y+b.height/2;
    return {x,y,hit:el.contains(document.elementFromPoint(x,y)),width:b.width,height:b.height};
  });
  assert.ok(hit.hit,selector+' not tappable '+JSON.stringify(hit));
  await p.touchscreen.tap(hit.x,hit.y);
}
async function phone(w,h){
  const c=await context(w,h),p=await visit(c),tap=selector=>touch(p,selector);
  const tag='phone-'+w;
  try{
    assert.equal((await state(p)).nextCueId,'C-001');
    if(w===320)await shot(p,tag+'-desk');
    await tap('#go');assert.equal((await state(p)).nextCueId,'C-002');
    await tap('#undo');assert.deepEqual(await state(p),original);
    await tap('#edit-active');
    await tap('#trigger');await replace(p,'Standby at doors');
    await tap('#action');await replace(p,'Hold at 80%');
    await tap('#note');await replace(p,'Green light, "go"\n待命');
    await tap('#move-down');
    if(w===320)await shot(p,tag+'-editor');
    await tap('#save');
    const edited=await state(p);
    assert.equal(edited.nextCueId,'C-001');assert.equal(edited.cues[1].note,'Green light, "go"\n待命');
    assert.equal(edited.cues[1].trigger,'Standby at doors');
    assert.equal(edited.cues[1].action,'Hold at 80%');
    await tap('#switch');
    await tap('#query');await p.keyboard.type('12.5');
    assert.equal(await p.locator('.cue-row').count(),2);
    await tap('[data-jump="C-019"]');
    assert.equal((await state(p)).nextCueId,'C-019');
    assert.deepEqual((await state(p)).calledCueIds,[]);
    await tap('#edit-active');await tap('#move-up');await tap('#save');
    const moved=await state(p);
    assert.equal(moved.cues[17].id,'C-019');
    assert.equal(moved.nextCueId,'C-019');
    if(w===390)await shot(p,tag+'-decimal');
    await tap('#go');
    assert.equal((await state(p)).nextCueId,'C-018');
    assert.deepEqual((await state(p)).calledCueIds,['C-019']);
    await tap('#switch');
    if(w===320)await shot(p,tag+'-filtered');
    await tap('#sheet-undo');
    assert.deepEqual(await state(p),moved);
    await tap('#sheet [data-edit="C-018"]');await tap('#note');await replace(p,'cancelled');await tap('#cancel');
    assert.deepEqual(await state(p),moved);
    await tap('#switch');await tap('#files');
    const pending=p.waitForEvent('download');
    await tap('[data-op="json"]');
    const json=await pending;await json.saveAs(file(tag+'.json'));
    assert.deepEqual(JSON.parse(fs.readFileSync(file(tag+'.json'))),moved);
    await tap('#go');
    await tap('#files');
    const chooser=p.waitForEvent('filechooser');
    await tap('[data-op="open"]');
    await (await chooser).setFiles(file(tag+'.json'));
    await p.waitForFunction(()=>document.querySelector('#next h3').textContent==='SND 12.5');
    assert.deepEqual(await state(p),moved);
    await evidence(p,tag);
    await p.reload();
    await p.waitForSelector('#edit-active');
    await tap('#undo');assert.equal((await state(p)).cues[18].id,'C-019');
    await tap('#undo');assert.deepEqual(await state(p),edited);
    await tap('#undo');assert.deepEqual(await state(p),original);
    log({passed:tag+' touch GO, Undo, edit, move, search, jump, cancel, file menu, JSON download, open, reload, 3 undos'});
  }catch(e){await shot(p,tag+'-failure');throw e}
  finally{await c.close()}
}
async function fullRun(width,height) {
  const ctx=await context(width,height), p=await visit(ctx);
  const tap=s=>touch(p,s);
  const client=await ctx.newCDPSession(p);
  async function swipe(x,from,to){
    const send=(type,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
    await send('touchStart',from);
    for(let i=1;i<=9;i++){
      await send('touchMove',Math.round(from+(to-from)*i/9));
      await p.waitForTimeout(18);
    }
    await send('touchEnd',to);
    await p.waitForTimeout(1350);
  }
  try{
    await tap('#switch');
    await swipe(80,height-40,170);
    const scroll=await p.locator('#sheet-scroll').evaluate(el=>el.scrollTop);
    assert.ok(scroll>0);
    await tap('#switch');
    await tap('#edit-active');await tap('#note');
    await replace(p,('g, two “cues” 手\n'+ 'long'.repeat(18)+'\n').repeat(10));
    await tap('#save');
    await swipe(80,height-90,100);
    const position=await p.locator('.desk-scroll').evaluate(el=>el.scrollTop);
    assert.ok(position>0);
    await tap('#undo');assert.deepEqual(await state(p),original);
    const overflow=[],wide=[],partial=[];
    for(let i=0;i<24;i++){
      const c=original.cues[i],s=await state(p);
      assert.equal(s.nextCueId,c.id);
      assert.equal(await p.locator('#next h3').textContent(),c.department+' '+c.number);
      assert.equal(await p.locator('#next .trigger').textContent(),c.trigger);
      assert.equal(await p.locator('#next .action').textContent(),c.action);
      assert.equal(await p.locator('#next .note').textContent(),c.note);
      const stats=await p.evaluate(()=>{
        const pane=document.querySelector('.desk-scroll'),preview=document.querySelector('.preview .pair'),go=document.querySelector('#go');
        return {wide:pane.scrollWidth-pane.clientWidth,overflow:pane.scrollHeight-pane.clientHeight,
          partial:preview?Math.round(preview.getBoundingClientRect().bottom-pane.getBoundingClientRect().bottom):0,
          bottom:go.getBoundingClientRect().bottom};
      });
      if(stats.wide>0)wide.push(c.id);
      if(stats.overflow>0)overflow.push([c.id,stats.overflow]);
      if(stats.partial>0)partial.push([c.id,stats.partial]);
      assert.ok(stats.bottom<=height);
      await tap('#go');
    }
    const end=await state(p);
    assert.deepEqual(end.calledCueIds,original.cues.map(c=>c.id));assert.equal(end.nextCueId,null);
    await tap('#undo');assert.equal((await state(p)).nextCueId,'C-024');
    await evidence(p,'complete-'+width);
    log({passed:'Touch scroll sheet + long note, all 24 GO and final Undo',width,scroll,position,wide,overflow,partial});
    assert.deepEqual(wide,[]);
  }catch(e){await shot(p,'full-'+width+'-failure');throw e}
  finally{await ctx.close()}
}
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  origin='http://127.0.0.1:'+server.address().port;
  url=origin+'/rehearsal/show/';
  try{
    browser=await chromium.launch({args:['--disable-gpu']});
    log({browser:browser.version(),url});
    for (const test of process.argv[3]==='full' ? [()=>fullRun(390,640),()=>fullRun(320,480)] : [desktop,()=>phone(390,640),()=>phone(320,480)]){
      try{await test()}catch(e){log({failure:String(e.stack).slice(0,1500)});process.exitCode=1}
    }
    log({errors,blocked});
    assert.deepEqual(errors,[]);assert.deepEqual(blocked,[]);
  }finally{
    if(browser)await browser.close();
    await new Promise(resolve=>server.close(resolve));
    log({stopped:true});
  }
})();

