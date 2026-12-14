const assert=require('node:assert/strict');
const fs=require('fs');
const sample=JSON.parse(fs.readFileSync('input/sample.json','utf8'));
const note='Café "B", Peña ½ — 花園\nCase, chargeur et batterie.';
const width=Number(process.argv[2]||1440);
const round=process.argv[3]||'1';
const mobile=width<500;
const height=mobile?(width===390?640:480):900;
let p;
const key=k=>p.keyboard.press(k);
const type=t=>p.keyboard.type(t);
const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)));
const active=()=>p.evaluate(()=>[document.activeElement.id,document.activeElement.getAttribute('aria-label'),document.activeElement.dataset.id]);
const isFocus=async sel=>p.evaluate(sel=>document.activeElement.matches(sel),sel);
async function tabTo(sel,reverse=false) {
 let count=0;
 while(count<30 && !(await isFocus(sel))) {await key(reverse?'Shift+Tab':'Tab');count++}
 assert(await isFocus(sel),'Focus missed '+sel+' after '+count+' tabs. Active '+JSON.stringify(await active()));
 return count;
}
const reach=async sel=>{await tabTo(sel);await key('Enter')};
const unique=async text=>{assert(await isFocus('#find'),'Expected search, reached '+JSON.stringify(await active()));await type(text);await key('Enter')};
const shot=async suffix=>{await p.screenshot({path:'output/'+suffix+'-'+width+'.jpg',quality:83})};
async function tap(sel){
 const b=p.locator(sel);await b.tap({timeout:2500});
}
const act=async sel=>mobile?tap(sel):reach(sel);
const chooser=async file=>{
 const [dialog]=await Promise.all([p.waitForEvent('filechooser'),act('#importWork')]);
 await dialog.setFiles(file);
};
async function exportFile(sel) {
 const [down]=await Promise.all([p.waitForEvent('download'),act(sel)]);
 const data=fs.readFileSync(await down.path(),'utf8');
 console.log('download',down.suggestedFilename(),data.length);
 return data;
}
async function sameViewport() {
 const v=await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,devicePixelRatio,navigator.maxTouchPoints]);
 assert.deepEqual(v,[width,height,width,1,mobile?1:0]);
}
async function checkStatus(name,ids) {
 await act('[data-view="'+name+'"]');
 assert.deepEqual(await p.locator('tbody tr').evaluateAll(rs=>rs.map(r=>r.dataset.id)),ids);
}
function checkCsv(csv,lib){
 const rows=[['Loan ID','Member ID','Member','Asset tag','Tool','Borrowed','Due','Status','Returned','Note']];
 for(const l of lib.loans){
  for(const i of l.items) rows.push([l.id,l.memberId,lib.members.find(m=>m.id===l.memberId).name,i.assetId,lib.assets.find(a=>a.id===i.assetId).name,l.borrowedOn,l.dueOn,i.returnedOn?'Returned':'On loan',i.returnedOn||'',l.note]);
 }
 const expected=rows.map(row=>row.map(f=>'"'+f.replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
 assert.equal(csv,expected);console.log('CSV exact all '+(rows.length-1)+' loan items, dates, IDs, escaped notes');
}
async function run(test) {
 await require('./server.cjs')(async (open,url)=>{
  try{
   p=await open(width,height); await sameViewport();
   await test(open,url);
   await sameViewport();
   console.log('PASS',width,height);
  }catch(e){
   console.error(e.stack.slice(0,1000));
   if(p && !p.isClosed()) {
    console.log('active',await active(),'date',await p.locator('#due').inputValue());await shot('failed-'+round);
   }
   process.exitCode=1
  }
 });
}
run(async (open,url)=>{
 const tool=id=>'[data-id="'+id+'"]';
 const remove=id=>'button[aria-label*="Remove"][aria-label*="'+id+'"]';
 const touchType=async(sel,text)=>{await tap(sel);await p.locator(sel).fill(text)};
 const find=async text=>touchType('#find',text);
 const ret=id=>'button[aria-label*="Return"][aria-label*="'+id+'"]';
 const expectOut=async(sel,pos=0)=>{
   const l=p.locator(sel).nth(pos);
   const box=await l.boundingBox();
   assert(box&&box.x>=0&&box.y>=0&&box.x+box.width<=width&&box.y+box.height<=height,'Not visible '+sel+' '+JSON.stringify(box));
   assert(box.height>=44&&box.width>=44,'Short action '+sel+' '+JSON.stringify(box));
 };
 await expectOut('#newLoan');await expectOut(ret('T-016'));
 await tap('#newLoan');await find('Jamie');await tap(tool('M-001'));
 assert(await p.locator('#showBasket').isDisabled());
 assert(await p.locator(tool('T-001')).isDisabled());
 await sameViewport();
 await find('cordless');await tap(tool('T-002'));await tap(tool('T-003'));
 await find('T-022');await tap(tool('T-022'));await expectOut('#showBasket');await tap('#showBasket');
 await expectOut('#submitLoan');await expectOut('#member');await expectOut(remove('T-022'));
 await tap(remove('T-022'));assert.equal(await p.locator('#basket .item').count(),2);
 await touchType('#note',note);
 await p.locator('#due').fill('2026-12-10');await tap('#submitLoan');
 assert.equal(await read(),null);assert.equal(await p.locator('#note').inputValue(),note);
 await p.locator('#due').fill('2026-12-28');await tap('#member');await tap('#cancel');assert(await p.locator('#review').isVisible());await tap('#member');await find('M007');await tap(tool('M-007'));
 assert.equal(await p.locator('#note').inputValue(),note);
 assert.equal(await p.locator('#due').inputValue(),'2026-12-28');
 await tap('#asset');await find('T-011');await tap(tool('T-011'));await tap('#showBasket');await tap(remove('T-011'));
 await sameViewport();await expectOut('#submitLoan');await tap('#submitLoan');
 const after=await read();
 assert.deepEqual(after.loans[0],{id:'L-009',memberId:'M-007',borrowedOn:sample.asOf,dueOn:'2026-12-28',note,items:[{assetId:'T-002',returnedOn:null},{assetId:'T-003',returnedOn:null}]});
 assert.equal(after.loans.length,sample.loans.length+1);assert.deepEqual(after.loans.slice(1),sample.loans);
 console.log('member, empty, unavailable, date rejection, add/remove and member correction on review, multiline note, commit pass');
 await tap('#newLoan');await tap(tool('M-003'));assert(await p.locator(tool('T-003')).isDisabled());
 assert.equal(await p.locator('#note').inputValue(),'');assert(await p.locator('#showBasket').isDisabled());
 await tap('#cancel');await p.reload();assert.deepEqual(await read(),after);
 await touchType('#search','M-007 T-002');await tap(ret('T-002'));
 const partial=await read();assert.deepEqual(partial.loans[0].items,[{assetId:'T-002',returnedOn:sample.asOf},{assetId:'T-003',returnedOn:null}]);
 await checkStatus('partial',['L-009']);await sameViewport();
 await expectOut(ret('T-003'));if(width===390){await p.waitForTimeout(200);await shot('partial')}
 await tap(ret('T-003'));await checkStatus('returned',['L-009']);
 await tap('#undo');assert.deepEqual(await read(),partial);
 await checkStatus('overdue',['L-005','L-003']);await checkStatus('partial',['L-009','L-006']);
 console.log('fresh basket, reload, search, selective return, complete, undo, status filters pass');
 await tap('#filesButton');const raw=await exportFile('#exportWork');assert.deepEqual(JSON.parse(raw),partial);
 checkCsv(await exportFile('#exportRows'),partial);
 await p.context().close();p=await open(width,height);assert.equal(await read(),null);
 await tap('#filesButton');await chooser({name:'transfer.json',mimeType:'application/json',buffer:Buffer.from(raw)});
 await p.waitForSelector('#files',{state:'hidden'});assert.deepEqual(await read(),partial);
 await p.reload();await tap('#undo');assert.deepEqual(await read(),after);
 await tap('#undo');assert.deepEqual(await read(),sample);
 await tap('#newLoan');await tap(tool('M-003'));await tap(tool('T-003'));await tap('#showBasket');
 await tap(remove('T-003'));assert(await p.locator('#submitLoan').isDisabled());
 assert.deepEqual(await read(),sample);
 await tap('#asset');await tap(tool('T-002'));await tap('#showBasket');await tap('#submitLoan');
 assert.equal((await read()).loans[0].items.length,1);await tap(ret('T-002'));
 assert.equal((await read()).loans[0].items[0].returnedOn,sample.asOf);
 console.log('clean-device transfer, two undos after reopening, empty basket, single checkout and return pass');
})
