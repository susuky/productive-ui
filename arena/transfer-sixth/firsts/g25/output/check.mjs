import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const directory=path.join('output',process.argv[2]);
await fs.mkdir(directory);
const base='/clubs/riverside/';
const root=path.resolve('site');
const server=http.createServer(async(req,res)=>{
  const name=new URL(req.url,'http://127.0.0.1').pathname;
  const local=path.resolve(root,name.slice(base.length)||'index.html');
  if(!name.startsWith(base)||!local.startsWith(root+'/'))return res.writeHead(404).end();
  try{
    const body=await fs.readFile(local);
    const mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml'};
    res.writeHead(200,{'content-type':(mime[path.extname(local)]||'text/plain')+'; charset=utf-8'}).end(body);
  }catch(e){res.writeHead(404).end()}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port, url=origin+base;
let browser;
const report={startedAt:new Date().toISOString(),url,checks:[],errors:[],blocked:[]};
const writeReport=async()=>fs.writeFile(path.join(directory,'report.json'),JSON.stringify(report,null,2));
const viewports=[[1440,900],[390,640],[320,480]];
async function context(width,height){
  const mobile=width<700;
  const ctx=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,acceptDownloads:true,serviceWorkers:'block'});
  await ctx.route('**/*',route=>{
    if(new URL(route.request().url()).origin===origin)return route.continue();
    report.blocked.push(route.request().url());return route.abort();
  });
  const page=await ctx.newPage();
  page.setDefaultTimeout(4000);
  page.on('pageerror',e=>report.errors.push({width,msg:e.stack}));
  page.on('console',m=>{if(m.type()==='error')report.errors.push({width,msg:m.text()})});
  await page.goto(url);
  return {ctx,page};
}
try{
  browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu'],headless:true});
  report.browser=browser.version();
  for(const [width,height] of viewports){
    const {ctx,page}=await context(width,height);
    const run={width,height,passed:[]};report.checks.push(run);
    const file=name=>path.join(directory,width+'-'+name);
    const shot=async(name,fullPage=false)=>page.screenshot({path:file(name+'.png'),fullPage});
    const mobile=width<700;
    const tap=async locator=>mobile?locator.tap():locator.click();
    try{
      run.metrics=await page.evaluate(()=>({cssWidth:innerWidth,cssHeight:innerHeight,scrollWidth:document.documentElement.scrollWidth,locale:navigator.language,dpr:devicePixelRatio,touch:navigator.maxTouchPoints,overflow:[...document.body.querySelectorAll('*')].filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+1).map(el=>[el.nodeName,el.className,el.scrollWidth-el.clientWidth])}));
      console.log(run.metrics);
      await shot('initial');
      assert.equal(run.metrics.cssWidth,width);
      assert.equal(run.metrics.cssHeight,height);
      assert.equal(run.metrics.scrollWidth,width);
      assert.equal(run.metrics.dpr,1);
      assert.equal(run.metrics.locale,'en-US');
      assert.equal(run.metrics.touch>0,mobile);
      assert.equal(await page.locator('.entry').count(),12);
      run.passed.push('Default populated board and CSS viewport');
      if(process.argv[3]==='full')await journey({page,ctx,mobile,tap,shot,file,run,width,height});
    }catch(e){
      run.failure=e.stack;console.error(e.message);await shot('failure');process.exitCode=1;
    }finally{await ctx.close();await writeReport()}
  }
}finally{
  if(browser)await browser.close();
  server.close();
  report.endedAt=new Date().toISOString();
  await writeReport();console.log({errors:report.errors,blocked:report.blocked});
  if(report.errors.length||report.blocked.length)process.exitCode=1;
}

async function journey({page,ctx,mobile,tap,shot,file,run,width,height}){
  const p=page;
  const el=s=>p.locator(s);
  const row=(id,a='edit')=>`#boards [data-row="${id}"] [data-act="${a}"]`;
  const activate=async selector=>tap(el(selector));
  const dialogAct=act=>activate('dialog [data-act='+act+']');
  const event=id=>activate(`#events [data-id="${id}"]`);
  const keyboardTo=async selector=>{
    for(let n=0;n<80;n++){
      if(await p.evaluate(sel=>document.activeElement.matches(sel),selector))return;
      await p.keyboard.press('Tab');
    }
    throw Error('Keyboard could not reach '+selector);
  };
  const board=async()=>el('#boards .board:not(.bench)').evaluateAll(boards=>boards.map(b=>[...b.querySelectorAll('.row')].map(el=>el.dataset.row||'-')));
  const time=async id=>el(row(id)+' .clock').innerText();
  const move=async id=>{
    if(mobile){await activate(row(id));await dialogAct('move')}
    else await activate(row(id,'move'));
  };
  const status=async (id,act)=>{
    if(mobile){await activate(row(id));await dialogAct(act)}
    else await activate(row(id,act));
  };
  const destination=(h,l)=>dialogAct('place][data-h="'+h+'"][data-l="'+l+'"');
  const undo=()=>activate('header [data-act=undo]');
  const editTime=async value=>{
    if(mobile){await dialogAct('clear');await el('#time').tap()}
    else {await el('#time').press('ControlOrMeta+a')}
    await p.keyboard.type(value);
  };
  const save=async()=>mobile?activate('dialog [type=submit]'):p.keyboard.press('Enter');
  const openFiles=()=>activate('header [data-act='+(mobile?'files':'export')+']');
  const download=async type=>{
    await openFiles();
    const [result]=await Promise.all([page.waitForEvent('download'),dialogAct(type)]);
    await result.saveAs(file('handoff.'+type));
    return fs.readFile(file('handoff.'+type),'utf8');
  };
  const allRows=()=>el('#boards .row').evaluateAll(els=>els.map(el=>el.innerText));
  const e50=[['E50-S010','E50-S006','E50-S003','E50-S011','E50-S007','E50-S012'],['E50-S008','E50-S002','E50-S004','E50-S009','E50-S001','E50-S005']];
  const e100=[['-','-','E100-S006','E100-S014','-','-'],['E100-S013','E100-S001','E100-S004','E100-S002','E100-S005','E100-S003']];
  assert.deepEqual(await board(),e50);
  assert.equal(await time('E50-S012'),'Unseeded');
  assert.match((await allRows())[4],/South · S007/);
  assert.match((await allRows())[10],/North · S001/);
  await event('E100');
  await shot('100m');
  assert.deepEqual(await board(),e100);
  assert.equal(await time('E100-S014'),'Unseeded');
  await event('E50');
  run.passed.push('Exact 20 initial placements across events; two unseeded, two Ava Chen identities');
  if(mobile)await activate(row('E50-S007'));
  else{
    await keyboardTo(row('E50-S007'));
    await p.keyboard.press('Enter');
    assert.equal(await el('#time').evaluate(e=>e===document.activeElement),true);
  }
  await shot('edit');
  await editTime('01:68.00');
  await save();
  assert.equal(await el('#time').getAttribute('aria-invalid'),'true');
  await editTime('00:29.07');
  await p.reload();
  assert.equal(await el('#time').inputValue(),'00:29.07');
  await save();
  assert.equal(await time('E50-S007'),'00:29.07');
  assert.equal(await time('E50-S001'),'00:32.40');
  assert.deepEqual(await board(),e50);
  run.passed.push('Native edit, invalid seconds rejected; uncommitted draft survives reload; save preserves other Ava and board');
  await move('E50-S007');
  await shot('destinations');
  await destination(2,5);
  const swapped=structuredClone(e50);
  swapped[0][4]='E50-S001';swapped[1][4]='E50-S007';
  assert.deepEqual(await board(),swapped);
  if(mobile)await undo();
  else await p.keyboard.press('Control+z');
  assert.deepEqual(await board(),e50);
  await activate('header [data-act=redo]');
  assert.deepEqual(await board(),swapped);
  run.passed.push('Cross-heat occupied swap, Undo, Redo');
  await status('E50-S001','scratch');
  assert.equal(await el('#boards .scratched').count(),1);
  assert.match(await time('E50-S001'),/Vacant/);
  await shot('scratch');
  await p.reload();
  assert.deepEqual(await board(),swapped);
  assert.equal(await el('#boards .scratched').count(),1);
  await move('E50-S012');
  await destination(1,5);
  assert.equal((await board())[0][4],'E50-S012');
  assert.equal((await board())[0][5],'-');
  assert.equal(await el('#boards .bench [data-row=E50-S001]').count(),1);
  await status('E50-S001','restore');
  await destination(1,6);
  assert.equal((await board())[0][5],'E50-S001');
  await undo();await undo();
  assert.deepEqual(await board(),swapped);
  assert.match(await time('E50-S001'),/Scratched/);
  run.passed.push('Scratch retains lane and identity, reload, vacant move, displaced scratch restored to open lane, two undos');
  await event('E100');
  assert.deepEqual(await board(),e100);
  assert.equal(await time('E100-S001'),'01:12.30');
  await activate(row('E100-S014'));
  await editTime('01:10.50');
  await save();
  assert.deepEqual(await board(),e100);
  await activate('[data-act=reseed]');
  await dialogAct('applySeed');
  assert.equal((await board())[1][3],'E100-S002');
  assert.equal((await board())[1][1],'E100-S014');
  await undo();
  assert.deepEqual(await board(),e100);
  await activate(row('E100-S014'));
  await dialogAct('clear');await save();
  assert.equal(await time('E100-S014'),'Unseeded');
  await event('E50');
  assert.deepEqual(await board(),swapped);
  await activate('[data-act=reseed]');await dialogAct('applySeed');
  assert.equal((await board())[1][2],'E50-S007');
  assert.equal(await el('#boards .scratched').count(),1);
  await undo();
  assert.deepEqual(await board(),swapped);
  run.passed.push('Event independence, exact tie breaks by ID, blank times, explicit reseed excludes scratches, undo');
  if(mobile)await activate('.searchToggle');
  await activate('#query');await p.keyboard.type('Ava');
  assert.equal(await el('#boards .row').count(),2);
  await shot('search');
  if(mobile)await activate('[data-act=closeFind]');else await p.keyboard.press('Escape');
  assert.deepEqual(await board(),swapped);
  const json=JSON.parse(await download('json'));
  const csv=await download('csv');
  assert.equal(json.entries.length,20);
  assert.equal(json.originalEntries.length,20);
  const exported=id=>json.entries.find(x=>x.entry_id===id);
  assert.equal(exported('E50-S001').status,'scratched');
  assert.equal(exported('E50-S001').lane,5);
  assert.equal(exported('E50-S001').heat,1);
  assert.equal(exported('E50-S007').heat,2);
  assert.equal(exported('E50-S007').seed_time,'00:29.07');
  assert.equal(json.originalEntries.find(r=>r.entry_id==='E50-S007').seed_time,'00:36.15');
  assert.equal(csv.trim().split('\r\n').length,21);
  assert.equal(csv.match(/"North, Masters"/g).length,2);
  assert.match(csv,/E50-S001,E50,S001,Ava Chen,North,00:32.40,scratched,,1,5/);
  assert.match(csv,/E50-S012,E50,S012,Leo Yang,South,,entered,,1,6/);
  run.passed.push('Search leaves lanes intact, actual JSON and CSV downloads with assignments, scratched entry, original time, blanks and quoted commas');
  await p.emulateMedia({media:'print'});
  assert.equal(await el('#pages article:visible').count(),2);
  assert.equal(await el('#pages tbody tr:visible').count(),24);
  assert.equal(await el('#pages tbody tr:visible').filter({hasText:'Scratched'}).count(),1);
  assert.equal(await el('#pages tbody tr:visible').filter({hasText:'North, Masters'}).count(),2);
  if(!mobile)await p.pdf({path:file('heat-sheets.pdf'),format:'A4'});
  await p.emulateMedia({media:'screen'});
  await activate('header [data-act=print]');
  run.passed.push('Print control; print CSS shows 2 events, 4 heats, 24 lanes and scratch');
  const fresh=await context(width,height);
  try{
    const f=fresh.page;
    const button=async selector=>tap(f.locator(selector));
    async function load(name){
      if(mobile)await button('header [data-act=files]');
      const [chooser]=await Promise.all([f.waitForEvent('filechooser'),button((mobile?'dialog':'header')+' [data-act=import]')]);
      await chooser.setFiles(file(name));
    }
    await load('handoff.json');
    await button('dialog [data-act=accept]');
    assert.equal(await f.locator(row('E50-S007')+' .clock').innerText(),'00:29.07');
    assert.equal(await f.locator('.scratched').count(),1);
    assert.equal(await f.locator('.board').nth(1).locator('.row').nth(4).getAttribute('data-row'),'E50-S007');
    await button(row('E50-S007'));
    await button('dialog [data-act=clear]');
    await f.keyboard.type('00:28.08');
    await button('dialog [type=submit]');
    await f.reload();
    assert.equal(await f.locator(row('E50-S007')+' .clock').innerText(),'00:28.08');
    await button('header [data-act=undo]');
    assert.equal(await f.locator(row('E50-S007')+' .clock').innerText(),'00:29.07');
    await load('handoff.csv');
    await f.getByRole('heading',{name:'Could not import'}).waitFor();
    assert.equal(await f.locator('#dialogTitle').innerText(),'Could not import');
    await button('dialog .x[data-act=close]');
    assert.equal(await f.locator(row('E50-S007')+' .clock').innerText(),'00:29.07');
    await f.screenshot({path:file('fresh-import.png')});
    run.passed.push('Fresh browser context import by file chooser, next correction persists, undo after reload, invalid import keeps data');
  }catch(e){await fresh.page.screenshot({path:file('fresh-failure.png')});throw e}
  finally{await fresh.ctx.close()}
  if(!mobile)await keyboardOnly({width,height,run,file});
  console.log(width,run.passed.length,'groups passed');
}
async function keyboardOnly({width,height,run,file}){
  const {ctx,page}=await context(width,height);
  try{
    async function press(selector){
      for(let i=0;i<90;i++){
        if(await page.evaluate(sel=>document.activeElement.matches(sel),selector)){
          await page.keyboard.press('Enter');
          return;
        }
        await page.keyboard.press('Tab');
      }
      throw Error('Unreachable by keyboard: '+selector);
    }
    await press('#events [data-id=E100]');
    await press('#boards [data-row=E100-S006] [data-act=scratch]');
    await press('#boards [data-row=E100-S014] [data-act=scratch]');
    await press('[data-act=reseed]');
    await press('dialog [data-act=applySeed]');
    assert.equal(await page.locator('.board:not(.bench)').count(),1);
    assert.equal(await page.locator('.scratched').count(),2);
    await press('#boards [data-row=E100-S006] [data-act=restore]');
    await press('dialog [data-act=place][data-h="2"][data-l="4"]');
    assert.equal(await page.locator('.board:not(.bench)').count(),2);
    assert.equal(await page.locator('.board').nth(1).locator('.row').nth(3).getAttribute('data-row'),'E100-S006');
    await press('#boards [data-row=E100-S006] [data-act=edit]');
    await page.keyboard.press('Control+a');
    await page.keyboard.type('02:11.87');
    await page.keyboard.press('Enter');
    await press('#boards [data-row=E100-S006] [data-act=move]');
    await press('dialog [data-act=place][data-h="1"][data-l="3"]');
    assert.equal(await page.locator('.board').first().locator('.row').nth(2).getAttribute('data-row'),'E100-S006');
    await page.keyboard.press('Control+z');
    assert.equal(await page.locator('.board').nth(1).locator('.row').nth(3).getAttribute('data-row'),'E100-S006');
    await press('header [data-act=export]');
    const [download]=await Promise.all([page.waitForEvent('download'),press('dialog [data-act=json]')]);
    await download.saveAs(file('keyboard-only.json'));
    const data=JSON.parse(await fs.readFile(file('keyboard-only.json'),'utf8'));
    assert.equal(data.entries.find(r=>r.entry_id==='E100-S006').seed_time,'02:11.87');
    assert.equal(data.entries.find(r=>r.entry_id==='E100-S014').status,'scratched');
    assert.equal(data.entries.find(r=>r.entry_id==='E50-S006').seed_time,'00:35.60');
    await page.reload();
    assert.equal(await page.locator('#events [aria-pressed=true]').getAttribute('data-id'),'E100');
    await page.screenshot({path:file('keyboard-only.png')});
    run.passed.push('Keyboard-only event switch, two scratches, reseed to a full heat, restore in new heat, edit, swap, undo, JSON, reload');
  }catch(e){await page.screenshot({path:file('keyboard-failure.png')});throw e}
  finally{await ctx.close()}
}
