const run=require('./browser.cjs'),a=require('node:assert/strict'),fs=require('node:fs');
const sample=JSON.parse(fs.readFileSync('input/sample.json')),legacy=JSON.parse(fs.readFileSync('output/legacy.json'));
const note='Álvaro, "bit set"\nJules Peña — 週日歸還。';
run(async(open,env)=>{
let p=await open(1440,900);
const el=s=>p.locator(s), key=k=>p.keyboard.press(k),type=t=>p.keyboard.type(t);
const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)));
const active=()=>p.evaluate(()=>document.activeElement.outerHTML.slice(0,125));
const nav=async(s,back=false)=>{
 for(let i=0;i<55;i++){
   if(await p.evaluate(s=>document.activeElement.matches(s),s))return;
   await key(back?'Shift+Tab':'Tab')
 }
 throw Error('Cannot reach '+s+' via Tab. Focus '+await active())
};
const choose=async(s,back=false)=>{await nav(s,back);await key('Enter')};
const search=async(t)=>{await nav('#find');await key('Control+a');await type(t);await key('Enter')};
const saveShot=name=>p.screenshot({path:'output/'+name+'.png'});
const download=async(s,f)=>{const dl=p.waitForEvent('download');await choose(s);await (await dl).saveAs('output/'+f)};
const importFile=async file=>{const selected=p.waitForEvent('filechooser');await choose('#importWork');await(await selected).setFiles(file)};
try{
 a.deepEqual(await p.evaluate(()=>sample),sample);
 await p.evaluate(data=>localStorage.setItem('northbank:'+location.pathname,JSON.stringify(data)),legacy);
 await p.reload();a.equal(await el('#loans tr').count(),7);
 a.match(await el('#loans').innerText(),/T-003/);a.deepEqual(await state(),legacy);
 await choose('#undo');a.deepEqual(await state(),sample);console.log('PASS legacy native single checkout, reload and undo to full sample');
 await choose('[data-view=overdue]');a.equal(await el('#loans tr').count(),2);a.match(await el('#loans').innerText(),/L-005/);a.match(await el('#loans').innerText(),/L-003/);
 await choose('[data-view=partial]');a.equal(await el('#loans tr').count(),1);a.match(await el('#loans').innerText(),/L-006/);
 await choose('[data-view=returned]');a.equal(await el('#loans tr').count(),2);
 await choose('[data-view=all]');a.equal(await el('#loans tr').count(),8);
 await key('/');await type('Pena');a.equal(await el('#loans tr').count(),1);
 await key('Control+a');await type('blue dust');a.match(await el('#loans').innerText(),/L-005/);
 await key('Control+a');await type('Jamie Park');a.equal(await el('#loans tr').count(),2);
 await key('Escape');await key('Tab');await key('n');
 a.equal(await el('#find').evaluate(x=>x===document.activeElement),true);
 console.log('PASS all filters, accent-insensitive name, note, and duplicate member search');
 await type('Jamie');a.equal(await el('#results button').count(),2);
 await key('ArrowDown');await key('Enter');a.match(await el('#person').innerText(),/M-001/);
 a.equal(await el('#submitLoan').isDisabled(),true);
 await search('T-001');a.equal(await el('#results button').isDisabled(),true);a.equal(await el('#basketCount').innerText(),'0');
 a.deepEqual(await state(),sample);
 await search('T-002');await search('T-002');a.equal(await el('#basketCount').innerText(),'1');a.equal(await el('#results button').isDisabled(),true);
 await search('T-003');await search('T-008');
 await choose('.remove[aria-label*="T-008"]');a.equal(await el('#basketCount').innerText(),'2');
 await nav('#note');await p.keyboard.insertText(note);
 await choose('#member',true);await search('M-007');
 a.match(await el('#person').innerText(),/M-007/);a.equal(await el('#note').inputValue(),note);a.equal(await el('#basketCount').innerText(),'2');
 console.log('PASS unavailable/duplicate and empty, three adds, remove returned copy, change member, preserve note and basket');
 await nav('#due');console.log('due before',await el('#due').inputValue());await key('ArrowRight');
 for(let i=0;i<8;i++)await key('ArrowDown');console.log('due after',await el('#due').inputValue());
 a.equal(await el('#due').inputValue(),'2026-12-13');await choose('#submitLoan');a.deepEqual(await state(),sample);a.equal(await el('#editor').isVisible(),true);a.match(await el('#formError').innerText(),/Due/);
 console.log('PASS keyboard invalid date rejected, no writes');
 await nav('#due');await key('ArrowRight');for(let i=0;i<10;i++)await key('ArrowUp');
 a.equal(await el('#due').inputValue(),'2026-12-23');await choose('#submitLoan');
 const checked=await state();
 a.deepEqual(checked.loans[0],{id:'L-009',memberId:'M-007',borrowedOn:'2026-12-14',dueOn:'2026-12-23',note,items:[{assetId:'T-002',returnedOn:null},{assetId:'T-003',returnedOn:null}]});
 a.deepEqual(checked.loans.slice(1),sample.loans);a.deepEqual(checked.history,[{type:'checkout',loanId:'L-009'}]);
 console.log('PASS one grouped loan with two physical copies, edited dates, multilingual multiline note');
 await key('Enter');a.equal(await el('#find').inputValue(),'');a.equal(await el('#basketCount').innerText(),'0');a.equal(await el('#note').inputValue(),'');
 await search('M-012');await search('T-003');a.equal(await el('#results button').isDisabled(),true);await key('Escape');if(await el('#editor').isVisible())await key('Escape');
 a.deepEqual(await state(),checked);
 await key('/');await type('T-003');a.equal(await el('#loans tr').count(),1);
 await choose('.return[aria-label*="T-002"]');const part=await state();a.deepEqual(part.loans[0].items,[{assetId:'T-002',returnedOn:'2026-12-14'},{assetId:'T-003',returnedOn:null}]);
 a.deepEqual(part.history.at(-1),{type:'return',loanId:'L-009',assetId:'T-002'});a.match(await el('#loans').innerText(),/Partial/);
 await saveShot('partial');await p.reload();await key('Control+z');a.deepEqual(await state(),checked);
 console.log('PASS immediate next member reset, cancel, per-copy return, reload, Ctrl+Z');
 await key('/');await type('T-003');await choose('.return[aria-label*="T-002"]');a.deepEqual(await state(),part);
 await choose('#filesButton',true);await download('#exportWork','transfer.json');await download('#exportRows','transfer.csv');
 a.deepEqual(JSON.parse(fs.readFileSync('output/transfer.json')),part);console.log('PASS filtered list exports full JSON with entire original and new history');
 await p.context().close();p=await open(1440,900);a.equal(await state(),null);
 await choose('#filesButton');await importFile('output/transfer.json');await el('#files').waitFor({state:'hidden'});a.deepEqual(await state(),part);
 await choose('#undo');a.deepEqual(await state(),checked);
 await choose('#undo');a.deepEqual(await state(),sample);
 console.log('PASS keyboard JSON transfer into clean context and undo return then checkout to sample');
 await choose('#filesButton',true);
 const malformed=structuredClone(sample);malformed.loans[0].items.push({assetId:'T-001',returnedOn:null});
 await importFile({name:'duplicate.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(malformed))});
 await el('#fileError').waitFor();a.deepEqual(await state(),sample);
 await importFile({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{')});a.deepEqual(await state(),sample);
 console.log('PASS invalid and double-booked JSON preserve preceding records');
} catch(e) {
 console.error('Focus',await active());
 if(!fs.existsSync('output/keyboard-first.png'))await saveShot('keyboard-first');
 throw e
}
});
