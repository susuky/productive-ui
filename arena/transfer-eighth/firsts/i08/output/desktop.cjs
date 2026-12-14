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
 assert.deepEqual(await p.evaluate(()=>work),sample);
 await key('Tab');await key('Tab');assert(await isFocus('#newLoan'));
 await key('Enter');await type('Jamie');
 assert.equal(await p.locator('#results button').count(),2);
 await key('Enter');assert(await isFocus('[data-id="M-001"]'));
 await key('Enter');
 assert.equal(await p.locator('#submitLoan').isDisabled(),true);
 await unique('T-001');assert.equal(await p.locator('#results button').isDisabled(),true);
 assert.equal(await read(),null);await key('Control+a');
 await unique('T002');await unique('T-003');await unique('T-004');
 assert.equal(await p.locator('#basket .item').count(),3);
 await reach('#member');await key('Escape');assert.match(await p.locator('#selectedMember').innerText(),/M-001/);await reach('#member');await unique('M-007');
 assert.match(await p.locator('#selectedMember').innerText(),/M-007/);
 assert.equal(await p.locator('#basket .item').count(),3);
 await reach('button[aria-label*="Remove"][aria-label*="T-004"]');
 assert.equal(await p.locator('#basket .item').count(),2);
 console.log('member names, unavailable, empty, three copies, member correction, remove pass');
 await tabTo('#due');await type('12132026');console.log('due typed',await p.locator('#due').inputValue());
 assert.equal(await p.locator('#due').inputValue(),'2026-12-13');
 await tabTo('#note');await p.keyboard.insertText(note.split('\n')[0]);await key('Enter');await type(note.split('\n')[1]);
 await reach('#submitLoan');
 assert.equal(await read(),null);
 assert.equal(await p.locator('#editor').isVisible(),true);
 assert.equal(await p.locator('#note').inputValue(),note);
 await key('Shift+Tab');await tabTo('#due');await type('12292026');
 console.log('corrected date',await p.locator('#due').inputValue());assert.equal(await p.locator('#due').inputValue(),'2026-12-29');
 await reach('#submitLoan');
 const after=await read();
 assert.deepEqual(after.loans[0],{id:'L-009',memberId:'M-007',borrowedOn:sample.asOf,dueOn:'2026-12-29',note,items:[{assetId:'T-002',returnedOn:null},{assetId:'T-003',returnedOn:null}]});
 assert.equal(after.loans.length,sample.loans.length+1);assert.deepEqual(after.loans.slice(1),sample.loans);
 assert(await isFocus('#newLoan'));
 await key('Enter');assert.equal(await p.locator('#basket .item').count(),0);assert.equal(await p.locator('#note').inputValue(),'');
 await unique('M-011');await unique('T-002');assert(await p.locator('#results button').isDisabled());await key('Escape');
 assert.deepEqual(await read(),after);await p.reload();assert.deepEqual(await read(),after);
 console.log('invalid date unchanged, corrected checkout, clean next member, reload pass');
 await key('/');await type('T002');await key('Enter');
 assert(await isFocus('button[aria-label*="T-002"]'));await key('Enter');
 const partial=await read();
 assert.deepEqual(partial.loans[0].items,[{assetId:'T-002',returnedOn:sample.asOf},{assetId:'T-003',returnedOn:null}]);
 await key('/');await key('Backspace');
 await checkStatus('overdue',['L-005','L-003']);await checkStatus('partial',['L-009','L-006']);
 await checkStatus('returned',['L-002','L-001']);await checkStatus('all',['L-009',...sample.loans.map(l=>l.id)]);
 await checkStatus('partial',['L-009','L-006']);
 await key('/');await type('CAFE');assert.equal(await p.locator('#loans tr').count(),1);
 await key('Tab');assert(await isFocus('[aria-label*="T-003"]'));await key('Shift+Tab');
 await tabTo('#filesButton',true);await key('Enter');
 const raw=await exportFile('#exportWork');const json=JSON.parse(raw);
 assert.deepEqual(json,partial);
 checkCsv(await exportFile('#exportRows'),partial);
 console.log('search, partial, statuses and filtered JSON pass');
 const invalid=structuredClone(json); invalid.loans[0].items.push({assetId:'T-001',returnedOn:null});
 const file=(data)=>({name:'loan.json',mimeType:'application/json',buffer:Buffer.from(data)});
 await chooser(file(JSON.stringify(invalid)));await p.waitForFunction(()=>document.getElementById('fileError').textContent);
 assert.deepEqual(await read(),partial);console.log('duplicate out copy import rejected, full saved state unchanged');
 await p.context().close();p=await open(width,height);assert.equal(await read(),null);
 await act('#filesButton');await chooser(file(raw));await p.waitForSelector('#files',{state:'hidden'});
 assert.deepEqual(await read(),partial);
 await p.reload();await key('Control+z');assert.deepEqual(await read(),after);
 await key('Control+z');assert.deepEqual(await read(),sample);
 await key('n');await unique('M-002');await unique('T-002');await key('Control+Enter');
 assert.equal((await read()).loans[0].items.length,1);
 await key('/');await type('T-002');await key('Enter');await key('Enter');
 const complete=await read();assert.equal(complete.loans[0].items[0].returnedOn,sample.asOf);
 await checkStatus('returned',['L-009','L-002']);
 await p.reload();await act('#undo');assert.equal((await read()).loans[0].items[0].returnedOn,null);
 console.log('clean-browser JSON, reload, LIFO undo, single checkout and return pass');
})
