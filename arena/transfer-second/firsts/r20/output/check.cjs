
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const http=require('node:http');
const path=require('node:path');
const dir=path.join(__dirname,process.argv[2]||'tests');
fs.mkdirSync(dir,{recursive:true});
const server=http.createServer((req,res)=>{
 const name=req.url.split('/').pop()||'index.html';
 if(!['index.html','style.css','start.js','app.js'].includes(name)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',({'js':'text/javascript','html':'text/html','css':'text/css'})[name.split('.').pop()]+';charset=utf-8');
 res.end(fs.readFileSync(path.join(__dirname,'../site',name)));
});
(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const url=`http://127.0.0.1:${server.address().port}/r20/some/nested/path/`;
 let browser,p;const errors=[];
 async function open(mobile){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},hasTouch:mobile,isMobile:mobile,acceptDownloads:true});
  page.setDefaultTimeout(2500);
  page.on('pageerror',err=>{console.error('ERROR',err);errors.push(err.message)});
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
  await page.goto(url);return page;
 }
 const s=()=>p.evaluate(()=>JSON.parse(localStorage.getItem(localStorage.key(0))));
 const row=async id=>(await s()).entries.find(r=>r.entry_id===id);
 const pos=async id=>{const r=await row(id);return [r.heat,r.lane]};
 const click=q=>p.locator(q).first().click();
 const act=a=>click(`[data-act="${a}"]`);
 const time=id=>click(`.clock[data-id="${id}"]`);
 const move=async(id,h,l)=>{await click(`.seat [data-act=move][data-id="${id}"]`);await click(`[data-h="${h}"][data-l="${l}"]`);await click('#apply')};
 const shot=async name=>p.screenshot({path:path.join(dir,name+'.png'),animations:'disabled'});
 const saveTime=async(id,t)=>{await time(id);await p.fill('#time',t);await click('#timeForm [type=submit]')};
 const download=async ext=>{
  await act('files');
  const dl=p.waitForEvent('download');await act(ext==='json'?'export':'csv');
  const result=await dl;await result.saveAs(path.join(dir,'meet.'+ext));
 };
 const checkWidth=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 try{
  browser=await chromium.launch({headless:true,args:['--disable-gpu']});
  p=await open(false);await checkWidth();await shot('desktop');
  const initial=await s();
  assert.equal(initial.entries.length,20);
  for(const [event,ids] of [['E50',['010','006','003','011','007','012','008','002','004','009','001','005']],['E100',[null,null,'006','014',null,null,'013','001','004','002','005','003']]]){
   for(let k=0;k<12;k++){
    const r=initial.entries.find(r=>r.event_id===event&&r.heat===Math.floor(k/6)+1&&r.lane===k%6+1);
    assert.equal(r?.swimmer_id??null,ids[k]?'S'+ids[k]:null);
   }
  }
  console.log('PASS both event lane orders, NT last, all 20 entries');
  await time('E50-S007');await p.fill('#time','00:65.09');await click('#timeForm [type=submit]');assert.match(await p.innerText('#error'),/Seconds/);assert.equal((await row('E50-S007')).seed_time,'00:36.15');await shot('invalid');
  await p.reload();await time('E50-S007');assert.equal(await p.inputValue('#time'),'00:65.09');await p.fill('#time','00:30.09');await click('#timeForm [type=submit]');
  assert.deepEqual(await pos('E50-S007'),[1,5]);assert.equal((await row('E50-S007')).seed_time,'00:30.09');assert.equal((await row('E50-S001')).seed_time,'00:32.40');
  console.log('PASS invalid time rejected, draft restored after reload, corrected hundredths without changing placement or namesake');
  await act('reseed');await click('#yes');assert.deepEqual(await pos('E50-S007'),[2,3]);await act('undo');assert.deepEqual(await pos('E50-S007'),[1,5]);
  await move('E50-S007',2,5);assert.deepEqual(await pos('E50-S007'),[2,5]);assert.deepEqual(await pos('E50-S001'),[1,5]);
  await p.reload();await act('undo');assert.deepEqual(await pos('E50-S007'),[1,5]);assert.deepEqual(await pos('E50-S001'),[2,5]);
  assert.deepEqual((await s()).entries.filter(r=>r.event_id==='E100'),initial.entries.filter(r=>r.event_id==='E100'));
  console.log('PASS explicit reseed, cross-heat swap of namesakes and undo after reload, other event untouched');
  await time('E50-S001');await click('#scratch');await click('#yes');
  assert.equal((await row('E50-S001')).status,'scratched');assert.equal((await row('E50-S001')).prior_lane,5);
  assert.equal(await p.locator('.seat.scratched').count(),1);await shot('scratch');
  await move('E50-S003',2,5);assert.deepEqual(await pos('E50-S003'),[2,5]);
  await click('.strip [data-id="E50-S001"]');await click('#restore');assert.deepEqual(await pos('E50-S001'),[null,null]);await download('csv');
  await click('.strip [data-act=move]');await click('[data-h="1"][data-l="3"]');await click('#apply');assert.deepEqual(await pos('E50-S001'),[1,3]);
  await act('undo');await act('undo');assert.equal((await row('E50-S001')).status,'scratched');
  fs.renameSync(path.join(dir,'meet.csv'),path.join(dir,'unassigned.csv'));
  console.log('PASS scratch, fill vacancy, occupied restore, assign and undo');
  await time('E50-S002');await p.fill('#time','00:31.');await act('close');
  await download('json');await download('csv');const now=await s();
  assert.deepEqual(now.original,initial.original);assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir,'meet.json'))),now);
  await p.emulateMedia({media:'print'});await p.pdf({path:path.join(dir,'both.pdf'),format:'A4'});
  assert.equal(await p.locator('#paper article:visible').count(),2);await p.emulateMedia({media:'screen'});
  await p.evaluate(()=>{window.print=()=>window.countPrinted=document.querySelectorAll('#paper article').length});
  await act('print');await click('[value=single]');await click('#print');assert.equal(await p.evaluate(()=>window.countPrinted),1);
  console.log('PASS JSON & CSV downloads, 2-event print media PDF, selected-event print action');
  await p.close();p=await open(true);await checkWidth();
  await act('files');await p.setInputFiles('#file',{name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{"version":1}')});
  await p.waitForSelector('#file-error:not(:empty)');assert.deepEqual((await s()).entries,initial.entries);
  await p.setInputFiles('#file',path.join(dir,'meet.json'));await click('#yes');assert.deepEqual(await s(),now);
  await p.reload();assert.deepEqual(await s(),now);await time('E50-S002');assert.equal(await p.inputValue('#time'),'00:31.');await shot('mobile-edit');
  await click('#discard');await click('[data-act=event][data-id=E100]');await shot('mobile-100');await checkWidth();
  await saveTime('E100-S014','01:10.50');await act('reseed');await click('#yes');assert.deepEqual(await pos('E100-S002'),[2,4]);assert.deepEqual(await pos('E100-S014'),[2,2]);
  await act('undo');await act('undo');assert.equal((await row('E100-S014')).seed_time,'');
  await click('[data-act=move][data-id=E100-S001]');await click('[data-h="1"][data-l="1"]');await shot('mobile-move');await checkWidth();await click('#apply');assert.deepEqual(await pos('E100-S001'),[1,1]);
  await act('entries');await shot('mobile-entries');await p.keyboard.press('Escape');
  console.log('PASS mobile import and reload with partial draft and complete history, malformed file rejection, NT edit, tie by ID, mobile move and entries');

  await click('[data-act=event][data-id=E50]');
  const prior100=(await s()).entries.filter(r=>r.event_id==='E100');
  await act('undo');
  assert.deepEqual((await s()).entries.filter(r=>r.event_id==='E100'),prior100);
  assert.equal((await s()).event,'E50');
  await click('[data-act=event][data-id=E100]');await act('undo');
  assert.deepEqual(await pos('E100-S001'),[2,2]);
  console.log('PASS event-specific undo in each event');
  await p.setViewportSize({width:360,height:434});
  await time('E100-S002');await p.fill('#time','');await shot('short-viewport');
  await click('#timeForm [type=submit]');assert.equal((await row('E100-S002')).seed_time,'');
  assert.deepEqual(await pos('E100-S002'),[2,4]);
  await act('undo');await checkWidth();await p.setViewportSize({width:390,height:844});
  await time('E100-S014');await click('#scratch');await click('#yes');await p.reload();
  await click('.scratch-note');await click('#restore');assert.deepEqual(await pos('E100-S014'),[1,4]);
  console.log('PASS blank time, short mobile viewport edit, reloaded scratch and vacant-lane restore');
  fs.renameSync(path.join(dir,'meet.json'),path.join(dir,'handoff.json'));
  await p.evaluate(()=>{Object.defineProperty(Storage.prototype,'setItem',{value(){throw new Error('unavailable')}})});
  await saveTime('E100-S001','01:11.01');assert.match(await p.innerText('#saved'),/Unsaved/);await download('json');
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir,'meet.json'))).entries.find(r=>r.entry_id==='E100-S001').seed_time,'01:11.01');
  fs.renameSync(path.join(dir,'meet.json'),path.join(dir,'storage-blocked.json'));
  console.log('PASS simulated write failure shows unsaved warning; JSON transfer still carries current change');
  for(const width of [320,360,390,580,700,890,1050,1280]){
   await p.setViewportSize({width,height:730});await checkWidth();
   await act('files');await checkWidth();await act('close');
  }
  assert.deepEqual(errors,[]);
  console.log('PASS 8 widths 320 to 1280, no browser errors');
 }catch(e){if(p&&!p.isClosed())await shot('failure');throw e}
 finally{if(browser)await browser.close();server.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

