const { chromium }=require('playwright');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const server=http.createServer((req,res)=>{
  const f=path.basename(req.url)||'index.html',file=path.join('site',f);
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()) {res.writeHead(404);return res.end();}
  res.setHeader('Content-Type',{'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'text/plain');
  res.end(fs.readFileSync(file));
});
server.listen(0,'127.0.0.1',async()=>{
 const base='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
 browser = await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--use-mock-keychain','--password-store=basic']});
 await Promise.allSettled([[1440,900],[390,640],[320,480]].map(async ([width,height])=>{
  const phone=width!==1440;
  const make=async()=>{
    const ctx=await browser.newContext({viewport:{width,height},isMobile:phone,hasTouch:phone,deviceScaleFactor:1,locale:'en-US',acceptDownloads:true});
    await ctx.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
    const p=await ctx.newPage();
    p.on('pageerror',e=>console.error(width,e));
    p.setDefaultTimeout(3500);
    await p.goto(base+'/local/index.html');await p.waitForSelector('.heat');
    await p.evaluate(()=>document.fonts.ready);
    return p;
  };
  let p=await make();
  const log=(...args)=>console.log(width,...args);
  const snap=async name=>p.screenshot({path:'output/'+width+'-'+name+'.png'});
  const viewport=()=>p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,document.documentElement.scrollWidth,navigator.language,navigator.maxTouchPoints]);
  log('viewport',await viewport());
  const activate=async sel=>{
    const loc=p.locator(sel).first();
    if(phone) return loc.tap();
    await loc.waitFor();
    for(let i=0;i<60;i++){
      if(await loc.evaluate(e=>document.activeElement===e))return p.keyboard.press('Enter');
      await p.keyboard.press('Tab');
    }
    throw Error('Unreachable '+sel);
  };
  const wait=()=>p.waitForTimeout(210);
  await snap('initial');
  assert.deepEqual((await viewport()).slice(0,4),[width,height,1,width]);

  const field=async (sel,value)=>{
    const loc=p.locator(sel);
    if(phone) await loc.tap();
    else {
      for(let i=0;i<10 && !await loc.evaluate(e=>e===document.activeElement);i++) await p.keyboard.press('Tab');
      assert(await loc.evaluate(e=>e===document.activeElement));
    }
    await p.keyboard.press('Control+A');await p.keyboard.type(value);
  };
  const edit=id=>'#workspace [data-edit="'+id+'"]';
  const move=id=>'#workspace [data-move="'+id+'"]';
  const seats=()=>p.locator('.heats .row').evaluateAll(rows=>rows.map(r=>r.querySelector('[data-edit]')?.dataset.edit||''));
  const ids=['010','006','003','011','007','012','008','002','004','009','001','005'].map(n=>'E50-S'+n);
  assert.deepEqual(await seats(),ids);
  await activate('[data-event="E100"]');
  assert.deepEqual(await seats(),['','','E100-S006','E100-S014','','','E100-S013','E100-S001','E100-S004','E100-S002','E100-S005','E100-S003']);
  await activate('[data-event="E50"]');
  log('starting placements passed');
  await activate(edit(ids[4]));await wait();await field('#time','00:61.00');await activate('#timeForm button[type=submit]');
  assert.match(await p.locator('#error').innerText(),/Seconds/);
  await field('#time','00:29.09');await p.reload();await p.waitForSelector('#time');await wait();assert.equal(await p.locator('#time').inputValue(),'00:29.09');
  await activate('#timeForm button[type=submit]');
  assert.deepEqual(await seats(),ids);
  assert.match(await p.locator(edit(ids[4])).innerText(),/29.09/);
  log('invalid time, draft after reload and stable time correction passed');
  await activate(move(ids[0]));await wait();await activate('[data-heat="2"]');await activate('[data-target="3"]');
  const swapped=ids.slice();[swapped[0],swapped[8]]=[swapped[8],swapped[0]];
  assert.deepEqual(await seats(),swapped);
  await p.reload();await p.waitForSelector('.heat');
  assert.deepEqual(await seats(),swapped);
  await activate('#undo');assert.deepEqual(await seats(),ids);
  await activate('#redo');assert.deepEqual(await seats(),swapped);
  log('cross-heat swap, reopen, undo and redo passed');
  await activate(edit(ids[10]));await wait();await activate('#scratch');
  assert.match(await p.locator('.heat .vacant').innerText(),/Scratched/);
  await snap('scratched');
  await activate('[data-event="E100"]');
  assert.match(await p.locator(edit('E100-S001')).innerText(),/01:12.30/);
  await activate('[data-event="E50"]');
  await activate(move(ids[7]));await wait();await activate('[data-target="5"]');
  assert.equal((await seats())[10],ids[7]);
  assert.equal((await seats())[7],'');
  await activate(move(ids[1]));await wait();await activate('#unassign');
  assert.equal((await seats())[1],'');
  log('scratch, cross-event independence, fill vacancy and unassign passed');
  const saved=await seats();
  const output=async type=>{
    await activate('#export');await wait();
    const [d]=await Promise.all([p.waitForEvent('download'),activate('#'+type)]);
    await d.saveAs('output/'+width+'-meet.'+type);
  };
  await output('json');await output('csv');
  const plan=JSON.parse(fs.readFileSync('output/'+width+'-meet.json'));
  assert.equal(plan.entries.length,20);assert.equal(plan.originalEntries.length,20);
  const byId=i=>plan.entries.find(e=>e.entry_id===ids[i]);
  assert.equal(byId(10).status,'scratched');assert.equal(byId(10).lane,5);
  assert.equal(byId(4).seed_time,'00:29.09');
  assert.equal(plan.originalEntries.find(e=>e.entry_id===ids[4]).seed_time,'00:36.15');
  assert.equal(byId(1).heat,null);
  assert(fs.readFileSync('output/'+width+'-meet.csv','utf8').includes('"North, Masters"'));
  log('portable JSON and CSV downloads passed');
  await activate('#reseed');await wait();await activate('#confirm');
  assert.equal((await seats())[8],ids[4]);await activate('#undo');assert.deepEqual(await seats(),saved);
  log('reseed and undo passed');
  await p.pdf({path:'output/'+width+'-heat.pdf',format:'A4'}); await activate('#print');await wait();await activate('#confirm');
  log('print activated and PDF created');
  await p.context().close();
  p=await make();
  const loadFile=async (file)=>{
    await activate('#import');await wait();
    const [picker]=await Promise.all([p.waitForEvent('filechooser'),activate('#files')]);
    await picker.setFiles(file);
  };
  await loadFile({name:'bad.csv',mimeType:'text/csv',buffer:Buffer.from('id,name\n1,B')});
  await p.waitForSelector('#error:not(:empty)');await activate('[data-close]');assert.deepEqual(await seats(),ids);
  await loadFile('output/'+width+'-meet.json');await activate('#confirm');assert.deepEqual(await seats(),saved);
  await activate(edit(ids[4]));await wait();await field('#time','00:27.03');await activate('#timeForm button[type=submit]');
  await p.reload();await p.waitForSelector('.heat');
  assert.match(await p.locator(edit(ids[4])).innerText(),/27.03/);
  log('bad file recovery and JSON handoff to fresh context plus continued edit passed');
  await loadFile('output/'+width+'-meet.csv');await activate('#confirm');assert.deepEqual(await seats(),saved);
  await loadFile(['site/meet.json','site/entries.csv']);await activate('#confirm');assert.deepEqual(await seats(),ids);
  log('CSV and original meet+CSV reimport passed');

  await activate(edit(ids[10]));await wait();await activate('#scratch');
  await activate(edit(ids[10]));await wait();await activate('#restore');assert.deepEqual(await seats(),ids);
  await activate(edit(ids[0]));await wait();await activate('#clear');await activate('#timeForm button[type=submit]');
  assert.match(await p.locator(edit(ids[0])).innerText(),/Unseeded/);assert.deepEqual(await seats(),ids);await activate('#undo');
  assert.match(await p.locator(edit(ids[0])).innerText(),/00:37.00/);
  await activate('#entries');await wait();await field('#query','Ava Chen');assert.equal(await p.locator('#roster .line').count(),2);
  await activate('#roster [data-edit="E50-S001"]');await wait();assert.match(await p.locator('p.byline').innerText(),/North/);await activate('[data-close]');
  await activate('[data-event="E100"]');await activate('[data-move="E100-S001"]');await wait();
  await activate('[data-heat="1"]');await activate('[data-target="1"]');assert.equal((await seats())[0],'E100-S001');assert.equal((await seats())[7],'');
  await snap('vacancy');await activate('#undo');assert.equal((await seats())[0],'');
  log('restore, clear time, roster lookup, E100 open lane move and undo passed');
 })).then(rr=>rr.forEach((r,i)=>{if(r.status==='rejected'){console.error(i,r.reason);process.exitCode=1}}));
 }finally{await browser?.close();server.close()}
});

