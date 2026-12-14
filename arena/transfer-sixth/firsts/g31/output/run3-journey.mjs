import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fresh,finish,sizes,log,capture,audit,prefix,errors,url} from './common.mjs';

const order50=['S010','S006','S003','S011','S007','S012','S008','S002','S004','S009','S001','S005'];
const order100=['-','-','S006','S014','-','-','S013','S001','S004','S002','S005','S003'];
const ids=p=>p.locator('.lane .row').evaluateAll(rows=>rows.map(b=>b.dataset.id?.split('-').pop()||'-'));
const action=id=>'#panel [data-action="'+id+'"]';
const lane=id=>'.row[data-id="'+id+'"]';
const event=id=>'#events [data-event="'+id+'"]';
const heat=h=>'#heats [data-heat="'+h+'"]';
const pick=h=>action('pick')+'[data-heat="'+h+'"]';
const dest=l=>action('assign')+'[data-lane="'+l+'"]';
const south=lane('E50-S007'),north=lane('E50-S001'),hundred=lane('E100-S001');
const dataAt=(obj,id)=>obj.entries.find(e=>e.entry_id===id);
const filename=(w,name)=>'output/'+prefix+'-'+w+'-'+name;

async function work(w,h){
  const mobile=w<800;
  let p=await fresh(w,h);
  const step=(...txt)=>log(w,...txt);
  const press=async (s,edge=false)=>{
    const x=p.locator(s);
    if(mobile){
      if(edge){
        const rect=await x.boundingBox();
        await x.tap({position:{x:Math.floor(rect.width)-5,y:Math.floor(rect.height)-6}});
      }else await x.tap();
    }else await x.click();
  };
  const check=(s,t)=>p.locator(s).innerText().then(x=>assert.ok(x.includes(t),s+' expected '+t+' got '+x));
  const save=async time=>{
    await p.locator('#time').fill(time);
    if(mobile)await press('#form .primary');else await p.keyboard.press('Enter');
  };
  const close=()=>mobile?press(action('close')):p.keyboard.press('Escape');
  const choose=async n=>{if(mobile)await press(heat(n))};
  const undo=()=>mobile?press('#undo'):p.keyboard.press('Control+z');
  const redo=async()=>{if(mobile){await press('#file');await press(action('redo'))}else await p.keyboard.press('Control+Shift+z')};
  const seed=async()=>{if(mobile){await press('#file');await press(action('reseed'))}else await press('#seed');await press(action('seed'))};
  const exportFile=async (kind,saveAs)=>{
    await press('#file');
    const [d]=await Promise.all([p.waitForEvent('download'),press(action(kind))]);
    const path=filename(w,saveAs);
    await d.saveAs(path);
    assert.equal(await d.failure(),null);
    return path;
  };
  const importFile=async(file,ok=true)=>{
    await press('#file');
    const [picker]=await Promise.all([p.waitForEvent('filechooser'),press(action('import'))]);
    await picker.setFiles(file);
    if(ok)await press(action('replace'));
    else {await p.getByText('Import failed',{exact:true}).waitFor();await close()}
  };
  const newClient=async()=>{
    await p.context().close();p=await fresh(w,h);
  };
  try{
    const view=await p.evaluate(()=>({w:innerWidth,h:innerHeight,touch:navigator.maxTouchPoints,dpr:devicePixelRatio,locale:navigator.language,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight}));
    step('cold',view);
    assert.deepEqual(view,{w,h,touch:mobile?1:0,dpr:1,locale:'en-US',sw:w,sh:h});
    assert.deepEqual(await ids(p),order50);
    await press(event('E100'));
    const got=await ids(p);
    step('E100',got);
    assert.deepEqual(got,order100);
    await capture(p,w+'-100');
    await choose(2);await check(hundred,'01:12.30');
    await press(event('E50'));
    await choose(2);await check(north,'S001');await check(lane('E50-S002'),'North, Masters');
    await capture(p,w+'-heat2');
    await choose(1);await check(south,'S007');await check(south,'South');
    if(!mobile){
      await p.keyboard.press('Tab');
      for(let i=0;i<20&&!await p.locator('.row:focus').count();i++)await p.keyboard.press('Tab');
      assert.equal(await p.locator('.row:focus').getAttribute('data-id'),'E50-S010');
      for(let i=0;i<4;i++)await p.keyboard.press('ArrowDown');
      assert.equal(await p.locator('.row:focus').getAttribute('data-id'),'E50-S007');
      await p.keyboard.press('ArrowRight');
      assert.equal(await p.locator('.row:focus').getAttribute('data-id'),'E50-S001');
      await p.keyboard.press('ArrowLeft');await p.keyboard.press('Enter');
      assert.equal(await p.locator('#time:focus').count(),1);
    }else await press(south+' .identity');
    await save('00:61.04');await check('#issue','00–59');
    await capture(p,w+'-invalid');
    await p.locator('#time').fill('00:28.0');await p.reload();
    assert.equal(await p.locator('#time').inputValue(),'00:28.0');
    await save('00:28.01');await check(south,'00:28.01');
    assert.deepEqual(await ids(p),order50);
    await p.reload();await check(south,'00:28.01');
    await capture(p,w+'-saved');
    await choose(2);await check(north,'00:32.40');
    await press(event('E100'));await check(hundred,'01:12.30');assert.deepEqual(await ids(p),order100);
    await press(event('E50'));await choose(1);
    step('clock validation, pending draft + reload, identity, event isolation passed');
    await seed();
    assert.equal((await ids(p))[8],'S007');
    await undo();assert.deepEqual(await ids(p),order50);
    await redo();assert.equal((await ids(p))[8],'S007');
    await undo();assert.deepEqual(await ids(p),order50);
    await choose(1);
    await press(south);await press(action('move'));await press(pick(2));await press(dest(5),true);
    const swapped=order50.slice();swapped[4]='S001';swapped[10]='S007';
    assert.deepEqual(await ids(p),swapped);
    await p.reload();await p.waitForSelector('#pool .row:visible');assert.deepEqual(await ids(p),swapped);
    await capture(p,w+'-swap');
    await undo();assert.deepEqual(await ids(p),order50);await choose(1);
    await press(south);await save('00:28.01');
    await redo();assert.deepEqual(await ids(p),swapped);await undo();
    await choose(1);await press(south);await press(action('scratch'));
    await check(south,'Vacant');await check('#changes','S007');
    await capture(p,w+'-scratch');await audit(p,w+'-scratch');
    await undo();await check(south,'00:28.01');
    await redo();await check(south,'Scratched');
    await press(south);await press(action('reinstate'));await check(south,'00:28.01');
    await undo();await check(south,'Vacant');
    step('reseed, cross-heat swap, unchanged save, persistent undo/redo, scratch and restore passed');
    await press(south);await press(action('fill'));await press(action('to-empty')+'[data-id="E50-S001"]');
    assert.equal((await ids(p))[4],'S001');assert.equal((await ids(p))[10],'-');
    await press('#changes [data-id="E50-S007"]');await press(action('reinstate'));
    await check('#changes','Unassigned');await undo();await check('#changes','Scratched');
    await choose(1);
    await press(lane('E50-S012'),true);await save('00:44.09');
    await check(lane('E50-S012'),'00:44.09');await press(lane('E50-S012'));await save('');
    await check(lane('E50-S012'),'Unseeded');
    await press(lane('E50-S012'),true);await p.locator('#time').fill('00:40.');await close();
    await check(lane('E50-S012'),'Draft');
    await press('#entries');await check('#panel','S007');await check('#panel','North, Masters');
    await capture(p,w+'-entries');await audit(p,w+'-entries');
    await close();
    await capture(p,w+'-handoff');
    const csv=await exportFile('csv','entries.csv'),json=await exportFile('export','meet.json');
    const file=JSON.parse(readFileSync(json,'utf8'));
    assert.equal(file.entries.length,20);assert.equal(file.originalEntries.length,20);
    assert.equal(file.drafts['E50-S012'],'00:40.');
    const sc=dataAt(file,'E50-S007');
    assert.deepEqual([sc.status,sc.heat,sc.lane,sc.prior_heat,sc.prior_lane,sc.seed_time],['scratched',null,null,1,5,'00:28.01']);
    assert.equal(file.originalEntries.find(e=>e.entry_id==='E50-S007').seed_time,'00:36.15');
    assert.equal(dataAt(file,'E50-S001').heat,1);
    assert.equal(dataAt(file,'E100-S001').seed_time,'01:12.30');
    assert.equal(dataAt(file,'E50-S002').team,'North, Masters');
    step('fill, occupied restore, blank clock, raw JSON and CSV downloads passed');
    await p.evaluate(()=>{window.print=()=>{window.printClicked=true}});
    if(mobile){await press('#file');await press(action('print'))}else await press('#print');
    assert.equal(await p.evaluate(()=>window.printClicked),true);
    const pdf=filename(w,'sheets.pdf');
    await p.pdf({path:pdf,format:'A4'});
    const pdfText=execFileSync('pdftotext',['-layout',pdf,'-'],{encoding:'utf8'});
    writeFileSync(filename(w,'sheets.txt'),pdfText);
    assert.equal(pdfText.split('\f').filter(s=>s.trim()).length,2);
    for(const str of ['50 m Freestyle','100 m Freestyle','S007','Scratched','00:28.01','01:12.30','North, Masters','Unseeded'])assert.ok(pdfText.includes(str),str);
    assert(!pdfText.includes('Move or swap'));
    await newClient();
    await importFile(json);await p.reload();await check(north,'00:32.40');await check('#changes','S007');
    await press(lane('E50-S012'));assert.equal(await p.locator('#time').inputValue(),'00:40.');
    await save('00:40.07');
    const file2=await exportFile('export','continued.json'),copy=JSON.parse(readFileSync(file2,'utf8'));
    assert.deepEqual(copy.originalEntries,file.originalEntries);
    assert.deepEqual(copy.entries,file.entries.map(e=>e.entry_id==='E50-S012'?{...e,seed_time:'00:40.07'}:e));
    await newClient();await importFile(file2);
    await check(lane('E50-S012'),'00:40.07');await undo();await check(lane('E50-S012'),'Unseeded');await redo();
    await press(lane('E50-S012'));await save('00:40.11');await check(lane('E50-S012'),'00:40.11');
    await importFile({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{')},false);
    await check(lane('E50-S012'),'00:40.11');
    await importFile({name:'invalid.csv',mimeType:'text/csv',buffer:Buffer.from(readFileSync(csv,'utf8').replace('00:32.40','9000'))},false);
    await check(lane('E50-S012'),'00:40.11');
    await importFile(csv);
    const round=JSON.parse(readFileSync(await exportFile('export','csv-round.json'),'utf8'));
    assert.deepEqual(round.entries,file.entries);assert.deepEqual(round.originalEntries,file.originalEntries);
    await importFile('input/entries.csv');assert.deepEqual(await ids(p),order50);await check(south,'00:36.15');
    step('PASS PDF readback, two independent JSON restores, corrections, rejected imports, CSV round trip and original CSV');
    await p.context().close();
  }catch(error){
    step('FAIL',error.stack);process.exitCode=1;
    try{await capture(p,w+'-fail')}catch{}
  }
}
try{await Promise.all(sizes.map(pair=>work(...pair)));assert.deepEqual(errors,[])}finally{await finish()}
