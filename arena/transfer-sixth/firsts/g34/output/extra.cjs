const run=require('./run.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
const folder='output/'+process.argv[2]+'/';
fs.mkdirSync(folder,{recursive:true});
run(async({create,sizes})=>{
 const p=await create(sizes[2]);
 const tap=async selector=>p.locator(selector).tap();
 const row=id=>'.record[data-entry="'+id+'"]';
 const act=id=>tap('[data-action="'+id+'"]');
 const check=async(h,l,id)=>{
  const occupant=await p.locator('.record[data-heat="'+h+'"][data-lane="'+l+'"]').getAttribute('data-entry');
  assert.equal(occupant,id);console.log('PASS',h,l,id)
 };
 const shot=async name=>{await p.waitForTimeout(130);await p.screenshot({path:folder+name+'.png'})};
 try{
 await shot('initial');
 await tap(row('E50-S007'));await act('scratch');await shot('scratch');
 await p.pdf({path:folder+'scratch.pdf',format:'A4'});
 await p.getByRole('button',{name:/Fill vacant lane after Ava Chen/}).tap();
 await shot('choose-replacement');await tap(row('E50-S012'));await check(1,5,'E50-S012');await check(1,6,null);
 await tap('#undo');await check(1,5,'E50-S007');
 await tap('#undo');await check(1,5,'E50-S007');
 await tap(row('E50-S007'));await tap('button[type=submit]');await tap('#redo');
 assert.equal(await p.getByRole('button',{name:/Fill vacant lane after Ava Chen/}).count(),1);console.log('PASS unchanged save retains redo');
 await tap('#undo');await tap(row('E50-S007'));await act('clear');await tap('button[type=submit]');await check(1,5,'E50-S007');
 assert.match(await p.locator(row('E50-S007')).innerText(),/Unseeded/);console.log('PASS blank time unseeded');
 await tap(row('E50-S007'));await p.locator('#timeInput').fill('00:32.40');await tap('button[type=submit]');
 await tap('.reseed');await shot('reseed-confirm');await act('confirm-seed');
 await check(2,5,'E50-S001');await check(2,1,'E50-S007');console.log('PASS tie broken by ID');
 await tap('[data-event="E100"]');await tap(row('E100-S001'));await p.locator('#timeInput').fill('01:13.19');await act('close');await p.reload();
 await tap(row('E100-S001'));assert.equal(await p.locator('#timeInput').inputValue(),'01:13.19');console.log('PASS unfinished edits and event restored');
 await act('cancel');await tap('#open');await p.locator('#file').setInputFiles('input/entries.csv');await act('confirm-import');
 await check(1,5,'E50-S007');await check(2,5,'E50-S001');console.log('PASS initial CSV loaded');
 await tap('#undo');await check(2,2,'E100-S001');console.log('PASS undo import restores selected event');
 await tap('#redo');await check(1,5,'E50-S007');
 await tap('.swap[data-entry="E50-S007"]');await p.getByRole('button',{name:'Cancel',exact:true}).tap();await check(1,5,'E50-S007');await shot('end');
 console.log('COMPLETE');
 }catch(e){await shot('failure');throw e;}
});
