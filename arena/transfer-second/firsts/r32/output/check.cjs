const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'), http=require('node:http'), path=require('node:path');
const run=process.argv[2]||'check';
const output=n=>path.join(__dirname,run+'-'+n);
const log=(...a)=>console.log(new Date().toISOString(),...a);
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.csv':'text/csv'};
const server=http.createServer((req,res)=>{
 const file=path.basename(req.url)||'index.html';
 if(!['index.html','style.css','source.js','meet.js','entries.csv'].includes(file)){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]+';charset=utf-8'});
 res.end(fs.readFileSync(path.join(__dirname,'../site',file)));
});
const faults=[];
async function start(b,url,mobile){
 const p=await b.newPage(mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}:{viewport:{width:1280,height:800}});
 p.setDefaultTimeout(3500);p.on('pageerror',err=>faults.push(err.message));
 p.on('request',req=>{if(!req.url().startsWith(url)&&!req.url().startsWith('blob:'))faults.push('External '+req.url())});
 await p.goto(url+'index.html');return p;
}
const position=(p,id)=>p.locator('.row:has(.person[data-id="'+id+'"])').evaluate(el=>[+el.dataset.heat,+el.dataset.lane]);
const board=p=>p.locator('.row').evaluateAll(rows=>rows.map(r=>r.querySelector('.person')?.dataset.id||null));
const row=(id,action)=>'.row [data-id="'+id+'"].'+action;
const getFile=async(p,selector,name)=>{
 const [download]=await Promise.all([p.waitForEvent('download'),p.click(selector)]);
 await download.saveAs(output(name));return fs.readFileSync(output(name),'utf8');
};
async function printProof(p){
 await p.evaluate(()=>{window.print=()=>{window.printClicked=true}});
 await p.click('#paper');assert(await p.evaluate(()=>window.printClicked));
 await p.emulateMedia({media:'print'});
 assert.equal(await p.locator('#printed section:visible').count(),2);
 assert.equal(await p.locator('#printed table:visible').count(),4);
 assert.match(await p.locator('#printed').innerText(),/Scratched/);
 const pdf=await p.pdf({path:output('heat-sheets.pdf'),format:'A4'});
 const pages=pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length;
 assert.equal(pages,2);
 await p.screenshot({path:output('print.png'),fullPage:true});
 await p.emulateMedia({media:'screen'});
 log('PASS Print button invokes printing; 2 A4 pages, 4 heat tables, scratched status');
}
(async()=>{
 let browser;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/local/meet/';
  browser=await chromium.launch({headless:true});
  const p=await start(browser,url,false);
  const e50=['010','006','003','011','007','012','008','002','004','009','001','005'].map(n=>'E50-S'+n);
  const e100=[null,null,'E100-S006','E100-S014',null,null,'E100-S013','E100-S001','E100-S004','E100-S002','E100-S005','E100-S003'];
  assert.deepEqual(await board(p),e50);
  await p.click('[data-event=E100]');assert.deepEqual(await board(p),e100);
  await p.click('[data-event=E50]');
  log('PASS all 24 initial lane positions including two NT and 4 vacant');
  await p.screenshot({path:output('desktop.png')});
  const a='E50-S007', other='E50-S001';
  await p.click(row(a,'seedtime'));await p.fill('#clock','00:62.10');
  await p.click('#timeForm .primary');assert(await p.isVisible('#problem'));
  await p.fill('#clock','00:27.01');await p.click('#timeForm .primary');
  assert.deepEqual(await board(p),e50);
  assert.equal(await p.innerText(row(a,'seedtime')),'00:27.01');
  assert.equal(await p.innerText(row(other,'seedtime')),'00:32.40');
  await p.reload();assert.equal(await p.innerText(row(a,'seedtime')),'00:27.01');
  await p.click('[data-event=E100]');assert.deepEqual(await board(p),e100);
  await p.click('[data-event=E50]');
  log('PASS invalid seconds rejected, hundredth correction, no implicit reseed, reload, duplicate identity and independent event');
  await p.click('#seed');await p.click('#doSeed');assert.deepEqual(await position(p,a),[2,3]);
  await p.click('#back');assert.deepEqual(await board(p),e50);
  await p.click(row(a,'swap'));await p.click('.target[data-heat="2"][data-lane="5"]');
  assert.deepEqual(await position(p,a),[2,5]);assert.deepEqual(await position(p,other),[1,5]);
  await p.reload();await p.click('#back');assert.deepEqual(await board(p),e50);
  await p.click(row(a,'scratch'));assert.equal((await board(p))[4],null);
  assert.match(await p.innerText('.retired'),/S007/);
  await p.click('#entries');assert.match(await p.innerText('.entry[data-id="'+a+'"]'),/00:36.15/);await p.click('.close');
  await p.click(row(other,'swap'));await p.click('.target[data-heat="1"][data-lane="5"]');
  assert.deepEqual(await position(p,other),[1,5]);assert.match(await p.innerText('.retired'),/S007/);
  log('PASS reseed, undo, two occupied lanes swapped and undone after reload, scratch retained and vacant lane filled');
  await p.click(row('E50-S012','person'));await p.fill('#clock','00:34.');await p.click('.close');
  await p.reload();assert.match(await p.innerText(row('E50-S012','seedtime')),/Draft/);
  await p.click('#files');
  const doc=JSON.parse(await getFile(p,'#exportMeet','meet.json'));
  assert.equal(doc.drafts['E50-S012'],'00:34.');assert.equal(doc.originalEntries.length,20);
  assert.equal(doc.entries.find(e=>e.entry_id===a).status,'scratched');
  const csv=await getFile(p,'#exportCsv','current.csv');assert.match(csv,/"North, Masters"/);
  await p.click('.close');await printProof(p);
  const m=await start(browser,url,true);
  await m.screenshot({path:output('mobile.png')});
  await m.tap('#files');await m.setInputFiles('#importMeet',{name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{')});
  await m.waitForSelector('#loadProblem:not(:empty)');
  await m.setInputFiles('#importMeet',output('meet.json'));await m.tap('#replace');
  assert.deepEqual(await board(m),await board(p));
  await m.tap(row('E50-S012','seedtime'));assert.equal(await m.inputValue('#clock'),'00:34.');
  await m.setViewportSize({width:390,height:450});await m.waitForTimeout(220);await m.screenshot({path:output('draft.png')});
  await m.fill('#clock','00:34.21');await m.tap('#timeForm .primary');await m.setViewportSize({width:390,height:844});
  await m.tap('#back');await m.tap('#back');assert.deepEqual(await position(m,other),[2,5]);
  assert.equal((await board(m))[4],null);
  log('PASS JSON round trip into new touch context, incomplete draft resumed, malformed input rejected, imported history undo');
  await m.tap('.retired button');assert.deepEqual(await position(m,a),[1,5]);
  await m.tap('[data-event=E100]');assert.deepEqual(await board(m),e100);
  await m.tap(row('E100-S002','swap'));await m.waitForTimeout(220);await m.screenshot({path:output('mobile-swap.png')});
  await m.tap('.target[data-heat="1"][data-lane="1"]');assert.deepEqual(await position(m,'E100-S002'),[1,1]);
  await m.tap(row('E100-S002','scratch'));await m.reload();await m.screenshot({path:output('mobile-scratch.png'),fullPage:true});
  await m.tap('.assign[data-heat="1"][data-lane="1"]');
  await m.tap('#panel [data-id="E100-S014"]');await m.tap('.retired button');
  assert(await m.isVisible('#extras [data-id="E100-S002"]'));await m.tap('#extras .swap');
  await m.tap('.target[data-heat="2"][data-lane="2"]');assert.deepEqual(await board(m).then(x=>x[7]),'E100-S002');
  await m.tap(row('E100-S002','seedtime'));await m.fill('#clock','');await m.tap('#timeForm .primary');
  assert.equal(await m.innerText(row('E100-S002','seedtime')),'NT');
  log('PASS touch restore, move, scratch, reload, vacancy fill, unassigned restoration, reassign, clearing a seed');
  for(const width of [320,360,390,430,600,768,900,901,1024,1131,1280]){
    await m.setViewportSize({width,height:800});
    const overflow=await m.evaluate(()=>({page:document.documentElement.scrollWidth>innerWidth,rows:Array.from(document.querySelectorAll('.row,.bar,.top,.actions,.person')).filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className)}));
    assert.deepEqual(overflow,{page:false,rows:[]},'overflow at '+width+' '+JSON.stringify(overflow));
  }
  assert.deepEqual(faults,[]);log('PASS 11 viewport widths 320–1280, no JS errors or external loads');
 }finally{if(browser)await browser.close();server.close();log('Browser and temporary HTTP server closed')}
})().catch(err=>{console.error(err);process.exitCode=1});

