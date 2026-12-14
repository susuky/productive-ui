const {chromium}=require('playwright');
const fs=require('node:fs');
const http=require('node:http');
const assert=require('node:assert/strict');
const original=JSON.parse(fs.readFileSync('input/show.json'));
const root='./site/';
const files=fs.readdirSync(root);
const server=http.createServer((req,res)=>{
  const name=req.url.split('?')[0].split('/').at(-1)||'index.html';
  if(!files.includes(name)){res.writeHead(404);return res.end()}
  const type={js:'text/javascript',html:'text/html',json:'application/json',svg:'image/svg+xml',css:'text/css'}[name.split('.').at(-1)];
  res.writeHead(200,{'Content-Type':type+'; charset=utf-8'});
  res.end(fs.readFileSync(root+name));
});
const errors=[];
const screens=[[1440,900],[390,640],[320,480]];
let browser,origin,active;
const prefix=process.argv[2]||'trial';
fs.mkdirSync('output/'+prefix,{recursive:true});
const path=name=>'output/'+prefix+'/'+name;
const shot=async (p,name)=>p.screenshot({path:path(name+'.png')});
async function contextFor(width,height){
  const touch=width<800;
  const ctx=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:touch,hasTouch:touch,acceptDownloads:true});
  await ctx.route('**/*',route=>{
    if(new URL(route.request().url()).origin===origin) return route.continue();
    errors.push('Blocked remote request '+route.request().url());return route.abort();
  });
  return ctx;
}
async function openPage(ctx){
  const p=await ctx.newPage();
  active=p;
  p.setDefaultTimeout(3200);
  p.on('pageerror', e=>errors.push(String(e)));
  p.on('console', m=>{if(m.type()==='error')errors.push(m.text())});
  await p.goto(origin+'/rehearsal/desk/index.html');
  await p.waitForSelector('#active h2');
  return p;
}
async function runner(test) {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  origin='http://127.0.0.1:'+server.address().port;
  try {
    browser=await chromium.launch({args:['--disable-gpu','--disable-background-networking']});
    console.log('Start',new Date().toISOString(),browser.version(),origin);
    await test();
    assert.deepEqual(errors,[]);
    console.log('PASS. No external requests, console or page errors.');
  } catch(e) {
    console.log(errors,e);
    if(active && !active.isClosed()) await shot(active,'failure');
    process.exitCode=1;
  } finally {
    if(browser) await browser.close();
    await new Promise(resolve=>server.close(resolve));
    console.log('Closed',new Date().toISOString());
  }
}
const measure=p=>p.evaluate(()=>({
  css:[innerWidth,innerHeight],dpr:devicePixelRatio,touch:navigator.maxTouchPoints,
  page:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],
  details: [document.querySelector('#details').clientHeight,document.querySelector('#details').scrollHeight],
  visibleOverflow:[...document.querySelectorAll('body,main,section,header,div,button,dialog')].filter(e=>e.clientWidth&&e.scrollWidth-e.clientWidth>1).map(e=>[e.id||e.className,e.scrollWidth,e.clientWidth])
}));
const byId = id => '.row:has(small:text-is("'+id+'"))';
const trigger='Green light at the rail';
const action='Bridge look, hold at 50%';
const note='Wait for "green", then GO.\nLower slowly — après. 待全暗再降下。';
const isDesk = p=>p.locator('#details').isVisible();
async function flow(w,h) {
  const ctx=await contextFor(w,h);
  const touch=w<800;
  let p=await openPage(ctx);
  const press=key=>p.keyboard.press(key);
  const button=async sel=>{
    const target=p.locator(sel);
    await target.waitFor({state:'visible'});
    if(touch) return target.tap();
    for(let k=0;k<75;k++){
      if(await target.evaluate(el=>el===document.activeElement)) return press('Enter');
      await press('Tab');
    }
    throw Error('Missing keyboard focus for '+sel);
  };
  const write=async (sel,txt)=>{
    if(touch) await p.tap(sel);
    else {
      for(let k=0;k<30;k++) {
        if(await p.locator(sel).evaluate(el=>el===document.activeElement)) break;
        await press('Tab');
      }
      assert(await p.locator(sel).evaluate(el=>el===document.activeElement),'keyboard field '+sel);
    }
    await press('Control+a');
    await press('Backspace');
    if(txt) await p.keyboard.type(txt);
  };
  const go=async()=>touch ? button('#go'):press('g');
  const checkNext=async (id,called)=>{
    const found=await p.locator('#active .cue-id').textContent();
    assert.equal(found,id);
    assert.equal(await p.locator('.count-text strong').textContent(),String(called));
  };
  const search=async q=>{
    if(touch && await isDesk(p)) await button('#switch');
    if(!touch&&!(await p.locator('#query').evaluate(e=>e===document.activeElement))) await press('/');
    await write('#query',q);
  };
  const save=()=>button('.dialog-actions .primary');
  const download=async (id,ext)=>{
    await button('#files');
    const d=p.waitForEvent('download');
    await button(id);
    const file=await d;
    await file.saveAs(path(w+'.'+ext));
  };
  const upload=async file=>{
    await button('#files');
    const chooser=p.waitForEvent('filechooser');
    await button('#open');
    await (await chooser).setFiles(file);
  };

  let box=await measure(p);
  assert.deepEqual(box.css,[w,h]);assert.deepEqual(box.page,[w,h]);
  assert.equal(box.dpr,1);assert.equal(box.touch,touch?1:0);
  console.log(w,'actual viewport, touch and scroll extents',JSON.stringify(box));
  await checkNext('C-001',0);
  assert.equal(await p.locator('.row').count(),24);
  await shot(p,w+'-desk');
  if(!touch){
    await p.keyboard.down('g');await p.keyboard.down('g');await p.keyboard.up('g');
  } else await go();
  await checkNext('C-002',1);
  await search('green');
  await checkNext('C-002',1);
  assert.equal(await p.locator('.row').count(),0);
  await search('12');
  await button('#filter button:text-is("LX")');
  await button(byId('C-016')+' .choose');
  await checkNext('C-016',1);
  assert.equal(await p.locator('.preview .cue-label').first().textContent(),'SND 12');
  await button('#edit-next');
  await write('#trigger',trigger);
  await write('#action',action);
  await write('#note',note);
  await checkNext('C-016',1);
  if(w===320) {
    console.log(w,'editor bounds',await p.locator('#position, .dialog-actions button').evaluateAll(nodes=>nodes.map(e=>[e.id||e.textContent,e.getBoundingClientRect().toJSON()])));
    await shot(p,w+'-edit');
  }
  await save();
  assert.equal(await p.locator('#call-trigger').textContent(),trigger);
  assert.equal(await p.locator('.note p').textContent(),note);
  console.log(w,'call, search, jump, field shortcut isolation and multiline save passed');

  await search('SND 12');
  await button('#filter button:text-is("SND")');
  assert.deepEqual(await p.locator('.label-cell small').allTextContents(),['C-017','C-019']);
  if(w===390) await shot(p,w+'-filter');
  await button(byId('C-017')+' .edit-row');
  await button('#after');
  await save();
  await checkNext('C-016',1);
  if(touch) await button('#switch');
  assert.equal(await p.locator('.preview .cue-label').first().textContent(),'LX 12.5');
  await go();await checkNext('C-018',2);
  await p.close();
  p=await openPage(ctx);
  await checkNext('C-018',2);
  await button('#undo');
  await checkNext('C-016',1);
  assert.equal(await p.locator('.note p').textContent(),note);
  assert.equal(await p.locator('.preview .cue-label').first().textContent(),'LX 12.5');
  await go();
  await checkNext('C-018',2);
  console.log(w,'reorder with hidden current ID, GO, close/reopen and undo passed');

  await search('SND 12');
  await download('#download','json');
  await download('#export','csv');
  const data=JSON.parse(fs.readFileSync(path(w+'.json')));
  const expected=structuredClone(original.cues);
  Object.assign(expected[15],{trigger,action,note});
  expected.splice(17,0,expected.splice(16,1)[0]);
  assert.deepEqual(data.cues,expected);
  assert.deepEqual(data.show,original.show);
  assert.deepEqual(data.calledCueIds,['C-001','C-016']);
  assert.equal(data.nextCueId,'C-018');
  assert.equal(data.history.at(-1).type,'call');
  console.log(w,'filtered download verified, complete JSON, CSV ready');
  await ctx.close();

  const second=await contextFor(w,h);
  p=await openPage(second);
  await checkNext('C-001',0);
  await upload({name:'wrong.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await p.waitForSelector('#file-error');
  await button('#file-menu [data-close]');
  await checkNext('C-001',0);
  await upload(path(w+'.json'));
  await p.waitForSelector('#file-menu',{state:'hidden'});
  await checkNext('C-018',2);
  await button('#undo');
  await checkNext('C-016',1);
  assert.equal(await p.locator('#call-action').textContent(),action);
  assert.equal(await p.locator('.note p').textContent(),note);
  await go();
  await checkNext('C-018',2);
  if(w===1440) await shot(p,w+'-handoff');
  await go();
  await checkNext('C-017',3);
  for(let n=0;n<2;n++) await button('#undo');
  await checkNext('C-016',1);
  await button('#undo');
  assert.equal(await p.locator('.preview .cue-label').first().textContent(),'SND 12');
  assert.equal(await p.locator('.note p').textContent(),note);
  await button('#undo');
  assert.equal(await p.locator('.note p').textContent(),original.cues[15].note);
  await button('#undo');
  await checkNext('C-002',1);
  console.log(w,'bad file recovery, fresh context import, Undo/continue and stepwise Undo passed');

  await search('C-001');
  await button(byId('C-001')+' .choose');
  await go();
  await checkNext('C-002',1);
  await button('#undo');
  await checkNext('C-001',1);
  await search('C-024');
  await button(byId('C-024')+' .choose');
  await go();
  assert(await p.locator('#go').isDisabled());
  assert.equal(await p.locator('#active h2').textContent(),'End of sheet');
  await button('#undo');
  await checkNext('C-024',1);
  console.log(w,'recall and end of sheet passed');
  await second.close();
}
runner(async()=>{for (const [w,h] of screens) await flow(w,h)});

