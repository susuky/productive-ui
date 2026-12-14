const run = require('./browser.cjs');
const assert = require('node:assert/strict');
const sample = require('../input/sample.json');
const note='Téléphone, pièce 2\nÀ vérifier.';
let p,cdp,width;
const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)));
const layout=async()=>{
 const sizes=await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth, ...Array.from(document.querySelectorAll('dialog[open],dialog[open] .details,dialog[open] #results'),x=>x.scrollWidth)]);
 assert.equal(sizes[0],width);assert.equal(sizes[1],width===390?640:480);
 assert.ok(sizes.slice(2).every(n=>n<=width),JSON.stringify(sizes));
};
const pick=id=>'#results button:has-text("'+id+'")';
const returnOne=id=>'[aria-label^="Return "][aria-label*="'+id+'"]';
const remove=id=>'[aria-label^="Remove "][aria-label*="'+id+'"]';
const see=async(sel)=>assert.equal(await p.locator(sel).isVisible(),true,sel);
const capture=async(name)=>{await layout();await p.waitForTimeout(150);await p.screenshot({path:'output/'+name+'-'+width+'.png'})};
const touch=async(sel)=>{
 const button=p.locator(sel);
 await button.waitFor({state:'visible'});
 const hit=await button.evaluate(b=>{
   const r=b.getBoundingClientRect();
   const x=Math.round(r.x+r.width/2),y=Math.round(r.y+r.height/2);
   return {x,y,hit:b.contains(document.elementFromPoint(x,y)),h:r.height,w:r.width};
 });
 assert.equal(hit.hit,true,'Touch target '+sel+' at '+JSON.stringify(hit));
 await p.touchscreen.tap(hit.x,hit.y);
};
const text=async(sel,value)=>{await touch(sel);await p.keyboard.insertText(value)};
const swipe=async(x,y,dy)=>{
 const send=(type,yy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:yy}]});
 await send('touchStart',y);
 for(let j=1;j<=9;j++){
   await send('touchMove',y+Math.round(j*dy/9));await p.waitForTimeout(24);
 }
 await p.waitForTimeout(80);await send('touchEnd');await p.waitForTimeout(180);
};
async function phone(open,i){
 p=await open(i);width=i===1?390:320;cdp=await p.context().newCDPSession(p);await layout();
 await touch('#newLoan');await text('#find','jamie');
 await touch(pick('M-001'));await layout();
 assert.equal(await p.locator(pick('T-001')).isDisabled(),true);
 await touch(pick('T-001'));assert.equal(await p.locator('#review').isDisabled(),true);
 await touch(pick('T-002'));await touch(pick('T-003'));
 await capture('pick');
 await text('#find','T-005');await touch(pick('T-005'));
 await touch('#review');await layout();
 assert.equal(await p.locator('#basket .item').count(),3);
 await touch(remove('T-005'));
 await touch('#member');await text('#find','M-007');await touch(pick('M-007'));
 await capture('review');
 await text('#note',note);await touch('#submitLoan');
 const saved=await read();
 assert.deepEqual(saved.loans[0],{id:'L-009',memberId:'M-007',borrowedOn:sample.asOf,dueOn:'2026-12-21',note,items:['T-002','T-003'].map(assetId=>({assetId,returnedOn:null}))});
 await layout();console.log('PASS',width,'same-name selection, change member, duplicate models, blocked copy, removed 1 and lent 2');
 await touch(returnOne('T-002'));await capture('returned');
 const partial=await read();assert.deepEqual(partial.loans[0].items.map(x=>x.returnedOn),[sample.asOf,null]);
 await p.reload();await touch('[data-view=partial]');await see('tr[data-loan=L-009]');
 await touch(returnOne('T-003'));await touch('[data-view=returned]');await see('tr[data-loan=L-009]');await layout();
 await p.reload();await touch('#undo');assert.deepEqual(await read(),partial);
 await touch('#undo');assert.deepEqual(await read(),saved);
 await touch('#undo');assert.deepEqual(await read(),sample);
 console.log('PASS',width,'partial, completed, reload, undo individual returns and checkout');
 await touch('#newLoan');await touch(pick('M-002'));await text('#find','T-004');await touch(pick('T-004'));await touch('#review');
 await touch(remove('T-004'));assert.equal(await p.locator('#submitLoan').isDisabled(),true);await touch('#submitLoan');assert.deepEqual(await read(),sample);
 await touch('#asset');await swipe(160,width===390?500:380,-140);
 assert.ok(await p.locator('#results').evaluate(e=>e.scrollTop)>0,'finger scroll in picker');
 await text('#find','T-022');await touch(pick('T-022'));await touch('#review');assert.equal(await p.locator('#note').inputValue(),'');
 await touch('#submitLoan');assert.equal((await read()).loans[0].items[0].assetId,'T-022');
 await touch(returnOne('T-022'));await touch('#newLoan');await text('#find','Peña');await touch(pick('M-005'));
 await text('#find','T-022');assert.equal(await p.locator(pick('T-022')).isEnabled(),true);
 await touch('#cancel');await touch('[data-view=overdue]');await layout();
 assert.equal(await p.locator('tbody tr').count(),2);
 await swipe(130,width===390?550:400,-195);await layout();
 console.log('PASS',width,'empty basket, scroll, next member, single loan, returned copy available, overdue filter');
 await p.context().close();
}
run(async({open})=>{
 for(const i of [1,2])try{await phone(open,i)}catch(e){
  console.error(e);const file='output/phone-failure-'+width+'-'+Date.now()+'.png';await p.screenshot({path:file});console.log('Retained',file);process.exitCode=1;
 }
});
