const {host,shot,get,assert,fs,sample}=require('./host.cjs');
const run=process.argv[2]||'journey';
const note='Café, lápiz "azul"\n歸還時請核對。\n';
host(async open=>{
let p=await open(1440,900);
const key=k=>p.keyboard.press(k), type=s=>p.keyboard.type(s), put=s=>p.keyboard.insertText(s);
const loc=s=>p.locator(s);
const focus=()=>p.evaluate(()=>[document.activeElement.id,document.activeElement.textContent.slice(0,40)]);
async function tabs(sel,back=false){
 for(let i=0;i<36;i++){
  if(await p.evaluate(s=>document.activeElement.matches(s),sel))return;
  await key(back?'Shift+Tab':'Tab');
 }
 throw Error('Tab failed '+sel+', reached '+JSON.stringify(await focus()))
}
async function hit(sel,back){await tabs(sel,back);await key('Enter')}
async function download(sel,output){
 const [d]=await Promise.all([p.waitForEvent('download'),hit(sel)]);
 await d.saveAs('output/'+output);
 console.log('download',d.suggestedFilename(),fs.statSync('output/'+output).size);
}
async function importJSON(file){
 await hit('#filesButton');
 const [c]=await Promise.all([p.waitForEvent('filechooser'),hit('#importWork')]);
 await c.setFiles('output/'+file);
 await p.waitForSelector('#files',{state:'hidden'})
}
const choose=async q=>{assert.equal((await focus())[0],'find');await type(q);await key('Enter')};
try {
 const old=structuredClone(sample);
 old.localDesk='B-7'; old.loans[0].items[0].box='green';old.assets[1].condition='good';old.members[1].profile='student';
 old.loans[0].items[0].returnedOn=old.asOf;old.history.push({type:'return',loanId:'L-008',assetId:'T-016'});
 await p.evaluate(v=>localStorage.setItem('northbank:'+location.pathname,JSON.stringify(v)),old);
 await p.reload();assert.deepEqual(await get(p),old);
 await hit('#undo');old.loans[0].items[0].returnedOn=null;old.history=[];
 assert.deepEqual(await get(p),old);
 console.log('Existing key, all original fields and previous Undo OK.');
 await p.reload();await hit('#newLoan');await type('Jamie Park');assert.equal(await loc('.choice').count(),2);
 await key('Tab');await key('Enter');assert.match(await loc('#changeMember').innerText(),/M-001/);
 await type('T-001');assert.ok(await loc('.choice').isDisabled());await key('Enter');assert.ok(await loc('#review').isDisabled());
 await key('Control+a');await choose('T-002');await choose('T-003');await choose('T-004');await hit('#review');
 await tabs('#note');await put(note);
 await hit('#member',true);await choose('M-007');
 await hit('#basket .item:nth-child(3) button',true);
 assert.equal(await loc('#basket .item').count(),2);
 assert.equal(await loc('#note').inputValue(),note);
 await key('Escape');await p.waitForSelector('#editor',{state:'hidden'});
 await hit('#newLoan');assert.equal(await loc('#note').inputValue(),note);
 await tabs('#due');await type('12132026');
 assert.equal(await loc('#due').inputValue(),'2026-12-13');
 await hit('#submitLoan');
 assert.ok(await loc('#editor').isVisible());assert.deepEqual(await get(p),old);
 console.log('Unavailable, member swap, remove, resume, invalid date OK.');
 await tabs('#due');await type('12272026');
 assert.equal(await loc('#due').inputValue(),'2026-12-27');
 await p.evaluate(()=>{window.setOrig=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new DOMException('Storage full','QuotaExceededError')}});
 await hit('#submitLoan');assert.deepEqual(await get(p),old);
 assert.match(await loc('#loanError').innerText(),/save/);
 assert.equal(await loc('#note').inputValue(),note);
 await p.evaluate(()=>{Storage.prototype.setItem=window.setOrig});
 await hit('#submitLoan');assert.ok(!(await loc('#editor').isVisible()));
 const checkout=structuredClone(old);
 checkout.loans.unshift({id:'L-009',memberId:'M-007',borrowedOn:old.asOf,dueOn:'2026-12-27',note,items:[{assetId:'T-002',returnedOn:null},{assetId:'T-003',returnedOn:null}]});
 checkout.history.push({type:'checkout',loanId:'L-009'});
 assert.deepEqual(await get(p),checkout);
 assert.equal((await focus())[0],'newLoan');
 console.log('Failed save, retry, multi checkout, next-member focus OK.');
 await hit('#newLoan');await choose('M-001');await choose('T-002');assert.ok(await loc('.choice').isDisabled());
 await key('Control+a');await choose('T-004');await hit('#review');await hit('#basket button',true);
 assert.ok(await loc('#submitLoan').isDisabled());assert.deepEqual(await get(p),checkout);await hit('#discard');
 await hit('[data-return="T-002"]');
 const returned=structuredClone(checkout);
 returned.loans[0].items[0].returnedOn=old.asOf;returned.history.push({type:'return',loanId:'L-009',assetId:'T-002'});
 assert.deepEqual(await get(p),returned);
 await p.reload();assert.deepEqual(await get(p),returned);
 await hit('#undo');assert.deepEqual(await get(p),checkout);
 await key('Enter');assert.deepEqual(await get(p),returned);
 await hit('[data-view="partial"]');assert.equal(await loc('tbody tr').count(),2);
 await hit('[data-view="overdue"]');assert.equal(await loc('tbody tr').count(),2);
 await hit('[data-view="returned"]');assert.equal(await loc('tbody tr').count(),2);
 await hit('[data-view="all"]');assert.equal(await loc('tbody tr').count(),9);
 await tabs('#search');await type('penA');
 assert.equal(await loc('tbody tr').count(),1);assert.match(await loc('tbody').innerText(),/M-005/);
 console.log('Empty basket, re-lending block, partial return, reload Undo, filters OK.');
 await hit('#filesButton',true);
 await download('#exportWork','transfer.json');
 await download('#exportRows','transfer.csv');
 assert.deepEqual(JSON.parse(fs.readFileSync('output/transfer.json')),returned);
 await p.context().close();p=await open(1440,900);assert.equal(await get(p),null);
 await importJSON('transfer.json');assert.deepEqual(await get(p),returned);
 await p.reload();await hit('#undo');assert.deepEqual(await get(p),checkout);
 await key('Control+z');assert.deepEqual(await get(p),old);
 console.log('Clean import, reload, Undo return then undo full basket OK.');
 await hit('#newLoan');await choose('M-012');await choose('T-022');await hit('#review');await hit('#submitLoan');
 assert.deepEqual((await get(p)).loans[0].items,[{assetId:'T-022',returnedOn:null}]);
 await hit('[data-return="T-022"]');await hit('[data-view="returned"]');assert.equal(await loc('tbody tr').count(),3);
 const continued=await get(p);
 await hit('#filesButton',true);await download('#exportWork','continued.json');
 await p.context().close();p=await open(1440,900);
 await importJSON('continued.json');assert.deepEqual(await get(p),continued);
 await hit('#undo');assert.equal((await get(p)).loans[0].items[0].returnedOn,null);
 console.log('Single checkout and return, completed filter, second transfer and undo OK.');
} catch(error) {
 console.log('Focus',await focus());
 await shot(p,run+'-failure');throw error;
}
});
