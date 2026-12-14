const run=require('./browser.cjs'),a=require('node:assert/strict'),fs=require('node:fs');
const original=JSON.parse(fs.readFileSync('input/sample.json'));
const note='Peña, "T-003"\nGarçon à vélo · 兩把';
run(async(open,env)=>{
for (const [w,h] of [[320,480],[390,640]]) {
 let p=await open(w,h);
 const el=s=>p.locator(s),tap=s=>el(s).tap();
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)));
 const shot=n=>p.screenshot({path:'output/'+n+'-'+w+'.png'});
 const type=async(s,t)=>{await tap(s);await p.keyboard.press('Control+a');await p.keyboard.insertText(t)};
 const pick=async id=>{await type('#find',id);await tap('#results button:enabled')};
 const filter=async(key,n)=>{await tap('#statusButton');await tap('[data-view='+key+']');a.equal(await el('#loans tr').count(),n);await bounds(key)};
 const bounds=async screen=>{
  const sizes=await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,devicePixelRatio,navigator.language,navigator.maxTouchPoints]);
  a.deepEqual(sizes,[w,h,w,1,'en-US',1]);
  const errors=await p.evaluate(()=>[...document.querySelectorAll('button,input,dialog,#editor .panels,#results,#review,#loans tr,.toolbar')].filter(e=>e.offsetWidth&&(e.getBoundingClientRect().left<-.5||e.getBoundingClientRect().right>innerWidth+.5||e.clientWidth+1<e.scrollWidth)).map(e=>[e.tagName,e.id,e.className,e.clientWidth,e.scrollWidth]));
  a.deepEqual(errors,[],screen+' '+JSON.stringify(errors));
 };
 const rtn=id=>tap('.return[aria-label*="'+id+'"]');
 const download=async (sel,file)=>{const d=p.waitForEvent('download');await tap(sel);await(await d).saveAs('output/'+file)};
 try{
  await bounds('home');if(w===320)await shot('home');
  await filter('overdue',2);await filter('partial',1);await filter('returned',2);await filter('all',8);await filter('current',6);
  await type('#search','M-007');a.equal(await el('#loans tr').count(),1);
  await type('#search','does not exist');await tap('#clear');
  console.log(w,'PASS filters and empty results');
  await tap('#newLoan');await bounds('member');
  await type('#find','Jamie');a.equal(await el('#results button').count(),2);
  await el('#results button').filter({hasText:'M-001'}).tap();
  a.equal(await el('#reviewButton').isDisabled(),true);
  await type('#find','Cordless');a.equal(await el('#results button').count(),3);a.equal(await el('#results button:disabled').count(),1);
  await el('#results button').filter({hasText:'T-002'}).tap();
  await type('#find','T-002');a.equal(await el('#results button').isDisabled(),true);
  await pick('T-003');await pick('T-007');await pick('T-008');await bounds('tools');
  await tap('#reviewButton');await bounds('basket');await tap('.remove[aria-label*="T-008"]');
  a.equal(await el('#basket .item').count(),3);
  await type('#note',note);a.equal(await el('#note').inputValue(),note);
  await tap('#member');await pick('M-007');a.match(await el('#person').innerText(),/M-007/);a.equal(await el('#note').inputValue(),note);
  await tap('#addMore');await type('#find','T-001');a.equal(await el('#results button').isDisabled(),true);
  await tap('#reviewButton');a.equal(await el('#basket .item').count(),3);a.equal(await el('#note').inputValue(),note);
  a.equal(await state(),null);
  console.log(w,'PASS member change, add, remove, unavailable and duplicate disabled, note retained, draft untouched');
  await tap('#submitLoan');await bounds('checkout');
  const checked=await state();a.equal(checked.loans.length,9);
  a.deepEqual(checked.loans[0],{id:'L-009',memberId:'M-007',borrowedOn:'2026-12-14',dueOn:'2026-12-21',note,items:['T-002','T-003','T-007'].map(assetId=>({assetId,returnedOn:null}))});
  a.deepEqual(checked.loans.slice(1),original.loans);
  await rtn('T-003');const partial=await state();a.deepEqual(partial.loans[0].items.map(i=>i.returnedOn),[null,'2026-12-14',null]);
  await filter('partial',2);await type('#search','L-009');a.equal(await el('#loans tr').count(),1);
  if(w===390)await shot('partial');
  await tap('#newLoan');a.equal(await el('#basketCount').innerText(),'0');a.equal(await el('#find').inputValue(),'');a.equal(await el('#note').inputValue(),'');
  await pick('M-003');await type('#find','T-002');a.equal(await el('#results button').isDisabled(),true);
  await pick('T-003');await tap('#reviewButton');await tap('#submitLoan');
  const repeat=await state();a.equal(repeat.loans[0].id,'L-010');a.equal(repeat.loans[0].items.length,1);a.equal(repeat.loans[0].items[0].assetId,'T-003');
  a.deepEqual(repeat.loans[1],partial.loans[0]);await p.reload();await tap('#undo');a.deepEqual(await state(),partial);
  console.log(w,'PASS fixed viewport grouped checkout, individual return, next member single-item re-lending, reload undo');
  await filter('overdue',2);await tap('#filesButton');await bounds('files');
  await download('#exportWork','transfer-'+w+'.json');await download('#exportRows','transfer-'+w+'.csv');
  a.deepEqual(JSON.parse(fs.readFileSync('output/transfer-'+w+'.json')),partial);await tap('#files [data-close]');
  await filter('current',7);await rtn('T-002');await rtn('T-007');await filter('returned',3);
  a.match(await el('#loans').innerText(),/L-009/);
  await p.context().close();p=await open(w,h);a.equal(await state(),null);
  await tap('#filesButton');const c=p.waitForEvent('filechooser');await tap('#importWork');await(await c).setFiles('output/transfer-'+w+'.json');
  await el('#files').waitFor({state:'hidden'});a.deepEqual(await state(),partial);await tap('#undo');a.deepEqual(await state(),checked);
  await tap('#undo');a.deepEqual(await state(),original);await bounds('undo');
  console.log(w,'PASS filtered full export, completed after final item, clean transfer, undo return and checkout');
  await p.context().close();
 }catch(e){if(!fs.existsSync('output/touch-first-'+w+'.png'))await shot('touch-first');throw e}
}
});
