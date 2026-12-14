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
 await p.context().close();
 p=await open(width,height,async page=>page.route(url+'**',r=>{
   const f=r.request().url().slice(url.length)||'index.html';
   if(!['app.js','index.html','style.css','sample.js'].includes(f))return r.abort();
   return r.fulfill({path:'input/product/'+f})
 }));
 await reach('#newLoan');await reach('#member');await type('M-003');await key('Tab');await key('Enter');
 await reach('#asset');await type('T-003');await key('Tab');await key('Enter');
 await tabTo('#note');await p.keyboard.insertText(note);await reach('#submitLoan');
 await reach('[aria-label*="Return"][aria-label*="T-003"]');
 const legacy=await read();assert.equal(legacy.history.length,2);
 assert.deepEqual(legacy.loans[0].items,[{assetId:'T-003',returnedOn:sample.asOf}]);
 await p.unroute(url+'**');await p.reload();
 assert.deepEqual(await p.evaluate(()=>work),legacy);assert.deepEqual(await read(),legacy);
 await reach('#filesButton');assert.deepEqual(JSON.parse(await exportFile('#exportWork')),legacy);await key('Escape');
 await act('#undo');assert.deepEqual((await read()).loans[0].items,[{assetId:'T-003',returnedOn:null}]);
 await act('#undo');assert.deepEqual(await read(),sample);
 console.log('legacy native borrowed, returned, updated at same pathname: exact records and old undo stack passed');
 const extended=structuredClone(sample);extended.asOf='2027-01-31';extended.sourceDesk='Workshop';
 extended.members[0].address='Québec';extended.loans[1].items[0].rack='H20';
 extended.loans[1].note='Lancée, Δ\n本週。';extended.assets[3].label='copy F';
 await act('#filesButton');await chooser({name:'extended.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(extended))});
 await p.waitForSelector('#files',{state:'hidden'});
 assert.deepEqual(await read(),extended);await key('n');await unique('M-001');await unique('T-002');
 assert.equal(await p.locator('#borrowed').inputValue(),'2027-01-31');
 assert.equal(await p.locator('#due').inputValue(),'2027-02-07');
 const waiting=p;p=await p.context().newPage();await p.goto(url);
 await key('n');await unique('M-007');await unique('T-002');await reach('#submitLoan');
 const other=await read();assert.equal(other.loans[0].memberId,'M-007');
 assert.deepEqual({...other,loans:other.loans.slice(1),history:[]},extended);
 p=waiting;await p.waitForFunction(()=>document.querySelector('#loanError').textContent);
 await reach('#submitLoan');assert.deepEqual(await read(),other);assert.match(await p.locator('#loanError').innerText(),/T-002 is unavailable/);
 await reach('button[aria-label*="Remove"][aria-label*="T-002"]');
 assert(await isFocus('#find'));await unique('T-003');await reach('#submitLoan');
 const fixed=await read();assert.equal(fixed.loans[0].items[0].assetId,'T-003');assert.equal(fixed.loans[1].items[0].assetId,'T-002');
 assert.equal(fixed.loans[0].dueOn,'2027-02-07');await reach('#filesButton');assert.deepEqual(JSON.parse(await exportFile('#exportWork')),fixed);
 checkCsv(await exportFile('#exportRows'),fixed);
 console.log('non-default working day and extra fields intact; competing tab checkout rejected before save; corrected basket passed');
});
