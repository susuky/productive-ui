'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {chromium}=require('playwright');
const out='output/'+(process.argv[2]||'first');
fs.mkdirSync(out,{recursive:true});
const files={'meet.js':'text/javascript','pool.css':'text/css','index.html':'text/html','meet.json':'application/json','entries.csv':'text/csv'};
const server=http.createServer((request,res)=>{
  const name=request.url.split('/').pop()||'index.html';
  if(!Object.hasOwn(files,name)){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':files[name]+'; charset=utf-8'}).end(fs.readFileSync('site/'+name));
});
let browser,url;
const summary=[];
const expected50=['010','006','003','011','007','012','008','002','004','009','001','005'];
const expected100=['','', '006','014','','','013','001','004','002','005','003'];
async function test(width,height){
  const mobile=width!==1440,errors=[],blocked=[],contexts=[],prefix=out+'/'+width;
  const result={width,height,steps:[],errors,blocked};
  summary.push(result);
  let page;
  const step=s=>{console.log(width,s);result.steps.push(s);};
  const ready=async()=>{await page.locator('#events button').first().waitFor();};
  async function open(){
    const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:'en-US',deviceScaleFactor:1});
    contexts.push(ctx);
    await ctx.route('**/*',route=>{
      if(new URL(route.request().url()).origin===new URL(url).origin)return route.continue();
      blocked.push(route.request().url());return route.abort();
    });
    page=await ctx.newPage();
    page.setDefaultTimeout(4500);
    page.on('pageerror',error=>errors.push(error.message));
    page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());});
    await page.goto(url);
    await ready();
    const viewport=await page.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,navigator.language,navigator.maxTouchPoints]);
    result.viewport=viewport;
    assert.deepEqual(viewport.slice(0,4),[width,height,1,'en-US']);
    assert.equal(viewport[4]>0,mobile);
    step('Open '+JSON.stringify(viewport));
  }
  async function hit(selector){
    const b=page.locator(selector).first();
    if(mobile)await b.tap();
    else {await b.focus();await page.keyboard.press('Enter');}
  }
  const a=(action,id='')=>'[data-action="'+action+'"]'+(id?'[data-id="'+id+'"]':'');
  const act=(action,id)=>hit(a(action,id));
  const row=id=>page.locator('.identity[data-id="'+id+'"]');
  const swap=async(id,h,l)=>{await act('move',id);await hit('[data-heat="'+h+'"][data-lane="'+l+'"]');};
  const lanes=()=>page.locator('#board .heats .lane').evaluateAll(els=>els.map(el=>el.querySelector('.identity')?.dataset.id.slice(-3)||''));
  const shot=async(name,fullPage=false)=>{
    const overflow=await page.evaluate(()=>Math.max(document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('dialog[open],.lane,.entry,.labels')].map(x=>x.scrollWidth-x.clientWidth)));
    await page.screenshot({path:prefix+'-'+name+'.png',fullPage});
    assert.equal(overflow,0,name+' overflow');
  };
  const undo=async()=>{if(mobile)await hit('#undo');else await page.keyboard.press('Control+z');};
  const fileAction=async action=>{if(mobile){await act('files');await hit('#panel '+a(action));}else await hit('.bar '+a(action));};
  async function download(extension,filename=extension){
    await fileAction('export');
    const waiter=page.waitForEvent('download');
    await act(extension);
    const download=await waiter;
    const dest=prefix+'-'+filename+'.'+extension;
    await download.saveAs(dest);
    return dest;
  }
  async function imported(pathToFile){
    await fileAction('import');
    await page.locator('#file').setInputFiles(pathToFile);
    await page.locator('[data-action=confirmImport]:enabled').waitFor();
    await act('confirmImport');
  }
  const save=()=>hit('button[type=submit]');
  const reload=async()=>{await page.reload();await ready();};
  try{
    await open();
    await shot('start');await shot('all',true);
    assert.deepEqual(await lanes(),expected50);
    if(!mobile){
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(()=>document.activeElement.dataset.action),'import');
      for(let i=0;i<3;i++)await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(()=>document.activeElement.dataset.id),'E50');
    }
    await act('event','E100');assert.deepEqual(await lanes(),expected100);
    await shot('second-event');
    step('All 24 original slots, ID, blank times last and both event orders');
    await swap('E100-S001',1,6);
    assert.equal((await lanes())[5],'001');assert.equal((await lanes())[7],'');
    await undo();assert.deepEqual(await lanes(),expected100);
    await act('event','E50');
    const s='E50-S007',north='E50-S001';
    await act('edit',s);
    await shot('edit');
    assert.equal(await page.locator('#time').inputValue(),'00:36.15');
    await page.locator('#time').fill('00:60.00');await save();
    assert.match(await page.locator('#issue').innerText(),/00–59/);
    await shot('bad-time');
    await reload();
    assert.equal(await page.locator('#time').inputValue(),'00:60.00');
    await page.locator('#time').fill('00:29.09');
    await page.locator('#note').fill('Coach says, "confirmed"\nDesk 1');
    await save();
    assert.deepEqual(await lanes(),expected50);
    assert.match(await row(s).innerText(),/00:29\.09/);assert.match(await row(north).innerText(),/00:32\.40/);
    await reload();
    assert.match(await row(s).innerText(),/00:29\.09/);
    step('Vacancy move and undo, invalid seed feedback, reload unfinished draft, edit seconds and keep identity, placement and note');
    await act('entries');
    await shot('roster');
    const original=await page.locator('.entry[data-id="'+s+'"]').innerText();
    assert.match(original,/00:36\.15/);assert.match(original,/00:29\.09/);
    await act('heats');
    await act('reseed');await act('confirmSeed');
    assert.equal((await lanes())[8],'007');
    await undo();assert.deepEqual(await lanes(),expected50);
    await act('move',s);await shot('move');
    await hit('[data-heat="2"][data-lane="3"]');
    const switched=expected50.slice();switched[4]='004';switched[8]='007';
    assert.deepEqual(await lanes(),switched);await reload();await undo();assert.deepEqual(await lanes(),expected50);
    await swap(s,2,3);
    await act('edit',north);await act('scratch');
    const scratch=switched.slice();scratch[10]='';
    assert.deepEqual(await lanes(),scratch);
    assert.match(await page.locator('.scratchline').innerText(),/S001/);
    await shot('scratch',true);
    await swap('E50-S004',2,5);
    await act('restore',north);
    assert.equal(await page.locator('.loose .identity').count(),1);
    await undo();await undo();assert.deepEqual(await lanes(),scratch);
    await act('event','E100');assert.deepEqual(await lanes(),expected100);
    assert.match(await row('E100-S001').innerText(),/01:12\.30/);
    await act('event','E50');await reload();assert.deepEqual(await lanes(),scratch);
    step('Entries, reseed, cross-heat swap, undo after reload, scratch, refill, restore to unassigned, undo twice, independent E100');
    await page.evaluate(()=>window.print=()=>window.wasPrinted=true);
    await fileAction('print');
    assert.equal(await page.evaluate(()=>window.wasPrinted),true);
    await page.emulateMedia({media:'print'});
    const paper=await page.locator('#paper').innerText();
    for(const token of ['SCRATCHED','00:29.09','No time','North, Masters','100 m Freestyle','S007','Heat 2','Vacant'])assert.ok(paper.includes(token),token);
    await page.emulateMedia({media:null});
    if(!mobile){
      await page.pdf({path:prefix+'.pdf',format:'Letter',printBackground:true});
      const text=execFileSync('pdftotext',['-layout',prefix+'.pdf','-']).toString();
      fs.writeFileSync(prefix+'-paper.txt',text);assert.equal(text.split('\f').filter(t=>t.trim()).length,2);
      assert.ok(text.includes('SCRATCHED')&&text.includes('00:29.09')&&text.includes('E100'));
    }
    step('Native print command + both event sheets'+(mobile?'':' + two-page Letter PDF text'));
    const json=await download('json'),csv=await download('csv');
    const data=JSON.parse(fs.readFileSync(json,'utf8'));
    assert.equal(data.originalEntries.length,20);
    assert.equal(data.entries.length,20);
    assert.equal(data.originalEntries.find(e=>e.entry_id===s).seed_time,'00:36.15');
    const ava=data.entries.find(e=>e.entry_id===north);
    assert.deepEqual([ava.status,ava.heat,ava.lane],['scratched',2,5]);
    const csvBody=fs.readFileSync(csv,'utf8');
    assert.ok(csvBody.includes('"North, Masters"')&&csvBody.includes('"Coach says, ""confirmed""\nDesk 1"'));
    await fileAction('import');
    await page.locator('#file').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{')});
    await page.locator('#issue:not(:empty)').waitFor();await shot('bad-file');
    assert.equal(await page.locator('[data-action=confirmImport]').isDisabled(),true);
    await act('close');
    assert.deepEqual(await lanes(),scratch);
    step('Both downloads, original records, CSV escaping comma, quotes, multiline, invalid file error without mutation');
    await open();await imported(json);assert.deepEqual(await lanes(),scratch);
    await act('edit',s);
    assert.equal(await page.locator('#time').inputValue(),'00:29.09');
    assert.equal(await page.locator('#note').inputValue(),'Coach says, "confirmed"\nDesk 1');
    await page.locator('#time').fill('00:29.11');await save();
    await reload();assert.match(await row(s).innerText(),/00:29\.11/);
    await imported(csv);assert.deepEqual(await lanes(),scratch);
    assert.match(await row(s).innerText(),/00:29\.09/);
    await act('edit',s);
    assert.equal(await page.locator('#note').inputValue(),'Coach says, "confirmed"\nDesk 1');
    await act('discard');
    await imported('input/entries.csv');assert.deepEqual(await lanes(),expected50);await undo();assert.deepEqual(await lanes(),scratch);
    step('Clean device JSON handoff and next correction, CSV round trip, original CSV import and undo');

    await act('edit',s);
    await page.locator('#time').fill('00:28.');
    await act('close');
    await act('move',s);
    await reload();
    assert.equal(await page.locator('.destination').count(),12);
    await act('cancelMove');
    const withDraft=await download('json','draft');
    await open();await imported(withDraft);
    await act('edit',s);
    assert.equal(await page.locator('#time').inputValue(),'00:28.');
    await act('discard');
    assert.match(await row(s).innerText(),/00:29\.09/);
    await act('restore',north);assert.deepEqual(await lanes(),switched);
    await act('edit',north);await act('clear');await save();
    assert.match(await row(north).innerText(),/No time/);
    await undo();assert.match(await row(north).innerText(),/00:32\.40/);
    await act('edit',north);await act('scratch');
    await swap('E50-S004',2,5);
    await act('restore',north);
    const unassignedCSV=await download('csv','unassigned');
    await imported(unassignedCSV);
    assert.equal(await page.locator('.loose .identity').count(),1);
    await swap(north,1,5);
    assert.equal((await lanes())[4],'001');
    step('Paused move on reload, portable incomplete draft, restore to original lane, clear seed and undo, unassigned CSV and reassignment');
    const dataWithTie=fs.readFileSync('input/entries.csv','utf8').replace('00:32.40','00:30.90').replace(',Lucas Kao,',',"Kao, Lucas",');
    await imported({name:'ties.csv',mimeType:'text/csv',buffer:Buffer.from(dataWithTie)});
    assert.equal((await lanes())[8],'001');assert.equal((await lanes())[9],'004');
    const tieFile=await download('csv','tie');
    assert.ok(fs.readFileSync(tieFile,'utf8').includes('"Kao, Lucas"'));
    await imported(tieFile);
    assert.match(await row('E50-S010').innerText(),/Kao, Lucas/);
    await fileAction('import');
    await page.locator('#file').setInputFiles({name:'duplicate.csv',mimeType:'text/csv',buffer:Buffer.from(dataWithTie.replace('E50-S002','E50-S001'))});
    await page.locator('#issue:not(:empty)').waitFor();
    assert.match(await page.locator('#issue').innerText(),/Duplicate/);
    await act('close');
    assert.equal((await lanes())[8],'001');
    step('Tie resolved by entry ID, quoted name round trip, duplicate ID rejection without mutation');
    assert.deepEqual(errors,[]);assert.deepEqual(blocked,[]);
    result.passed=true;
  }catch(err){
    result.failure=err.stack;process.exitCode=1;console.error(width,err.stack);
    if(page) await page.screenshot({path:prefix+'-failure.png'}).catch(()=>{});
  }finally{for(const ctx of contexts)await ctx.close();fs.writeFileSync(out+'/report.json',JSON.stringify(summary,null,2));}
}
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  url='http://127.0.0.1:'+server.address().port+'/pool/meet/';
  try{
    browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
    for(const [w,h] of [[1440,900],[390,640],[320,480]])await test(w,h);
  }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});

