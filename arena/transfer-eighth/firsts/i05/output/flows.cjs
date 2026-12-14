const run = require('./browser.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const sample=require('../input/sample.json');
const pass=process.argv[2]||'first';
const note='Pêña, "bit" – matériel\n花園の工具\n\n  Back by four.';
const state=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)));
const waitFor=(p,n)=>p.waitForFunction(n=>JSON.parse(localStorage.getItem('northbank:'+location.pathname))?.history.length===n,n);
const active=p=>p.evaluate(()=>document.activeElement.id||document.activeElement.outerHTML.slice(0,90));
function controls(p,w) {
 const key=k=>p.keyboard.press(k);
 const type=v=>p.keyboard.type(v);
 const tab=async(s,back=false)=>{
   for(let i=0;i<85;i++){
     if(await p.evaluate(s=>document.activeElement.matches(s),s))return;
     await key(back?'Shift+Tab':'Tab');
   }
   throw Error('Tab could not reach '+s+' from '+await active(p));
 };
 const act=async(s,back=false)=>{
   if (w<500) return p.locator(s).first().tap();
   await tab(s,back);
   await key('Enter');
 };
 return {key,type,tab,act};
}
run(async({open,sizes,shot})=>{
  for(const [w,h] of sizes) {
    const p=await open(w,h);
    try {
    const {key,type,tab,act}=controls(p,w);
    const touch=w<500;
    const edge=async(s,x)=>{const r=await p.locator(s).boundingBox();await p.touchscreen.tap(x<0?r.x+r.width-4:r.x+4,r.y+r.height/2);};
    const clickOpen=async()=>touch?edge('#newLoan',w===320?1:-1):act('#newLoan');
    const search=async text=>{
      if(touch)await act('#search');else await key('/');
      await key('Control+a');await type(text);
    };
    assert.deepEqual(await p.evaluate(()=>sample),sample);
    for(const [view,n] of [['overdue',2],['partial',1],['returned',2],['all',8],['current',6]]){
      await act('[data-view="'+view+'"]');
      assert.equal(await p.locator('#loans tr').count(),n);
    }
    await search('pena');assert.equal(await p.locator('#loans tr').count(),1);
    await key('Control+a');await key('Backspace');
    console.log(w,'sample, accent search, open / overdue / partial / completed / all passed');
    await clickOpen();
    assert.equal(await active(p),'memberQuery');
    await type('Jamie');
    assert.equal(await p.locator('#people button').count(),2);
    await act('#people button:first-child');
    assert.equal(await active(p),'find');
    await type('T-001');
    assert.equal(await p.locator('#results button').isDisabled(),true);
    await key('Enter');
    assert.equal(await state(p),null);
    assert.equal(await p.locator('#submitLoan').isDisabled(),true);
    await key('Control+a');await type('drill');
    if(touch){await act('#results button:nth-child(2)');await act('#results button:nth-child(3)');}
    else{await key('ArrowDown');await key('Enter');await key('ArrowDown');await key('ArrowDown');await key('Enter');}
    await type('T-005');
    if (touch) await act('#results button'); else await key('Enter');
    assert.equal(await p.locator('#chosen button').count(),3);
    if(touch) await edge('#review',-1);
    await act('#chosen .item:nth-child(2) button');
    assert.equal(await p.locator('#chosen button').count(),2);
    console.log(w,'blocked unavailable asset and empty basket, chose three, removed middle, active',await active(p));
    if (!touch) {
      await tab('#due');
      await type('12132026');
      console.log('Invalid due date entered',await p.locator('#due').inputValue());
      await act('#submitLoan');
      assert.match(await p.locator('#editError').innerText(),/due date/);
      assert.equal(await state(p),null);
      console.log('retained invalid draft',await active(p));
      await key('Home');await key('ArrowLeft');await key('ArrowLeft');await type('12262026');
      console.log('Corrected due date entered',await p.locator('#due').inputValue());
      assert.equal(await p.locator('#due').inputValue(),'2026-12-26');
      await tab('#note');
    } else await act('#note');
    await p.keyboard.insertText(note);
    await act('#member',true);
    await type('M-007');
    if (touch) await act('#people button'); else await key('Enter');
    assert.match(await p.locator('#member').innerText(),/M-007/);
    assert.equal(await p.locator('#note').inputValue(),note);
    assert.equal(await p.locator('#chosen button').count(),2);
    if(touch)await edge('#submitLoan',w===320?-1:1);else await act('#submitLoan');
    await waitFor(p,1);
    const original=await state(p);
    assert.deepEqual(original.loans.slice(1),sample.loans);
    const loan={id:'L-009',memberId:'M-007',borrowedOn:sample.asOf,dueOn:touch?'2026-12-21':'2026-12-26',note,items:[{assetId:'T-002',returnedOn:null},{assetId:'T-005',returnedOn:null}]};
    assert.deepEqual(original.loans[0],loan);
    assert.equal(await active(p),'newLoan');
    console.log(w,'two tools as one loan to changed member, dates, multiline note and all old loans preserved');
    if(touch)await clickOpen();else await key('Enter');
    await type('M-012'); if(touch)await act('#people button');else await key('Enter');
    assert.equal(await p.locator('#note').inputValue(),'');
    await type('T-002');assert.equal(await p.locator('#results button').isDisabled(),true);
    await key('Control+a');await type('T-024');
    if(touch){await act('#results button');await act('#review');}else await key('Enter');
    await act('#submitLoan');await waitFor(p,2);
    assert.equal((await state(p)).loans[0].items[0].assetId,'T-024');
    await act('#undo',true);await waitFor(p,1);
    assert.deepEqual((await state(p)).loans,original.loans);
    console.log(w,'next member, single checkout, undo passed');
    await search('T-002');
    if(touch)await act('[data-asset="T-002"]');else{await key('Enter');await key('Enter');}
    await waitFor(p,2);
    assert.equal(await active(p),'undo');
    const returned=await state(p);
    const returnedLoan=structuredClone(loan);
    returnedLoan.items[0].returnedOn=sample.asOf;
    assert.deepEqual(returned.loans[0],returnedLoan);
    assert.deepEqual(returned.loans.slice(1),sample.loans);
    if(w===390)await shot(p,pass+'-partial');
    await p.reload();await act('#undo');await waitFor(p,1);
    assert.deepEqual((await state(p)).loans,original.loans);
    await act('#redo',true);await waitFor(p,2);
    assert.deepEqual(await state(p),returned);
    console.log(w,'individual partial return, reload undo, redo passed');
    await act('[data-view="overdue"]');
    assert.equal(await p.locator('#loans tr').count(),2);
    await act('#filesButton',true);
    async function download(id,ext) {
      const ready=p.waitForEvent('download');await act('#'+id);const d=await ready;
      const file='output/'+pass+'-'+w+'.'+ext;
      await d.saveAs(file);
      return file;
    }
    const json=await download('exportWork','json');
    assert.deepEqual(JSON.parse(fs.readFileSync(json,'utf8')),returned);
    await download('exportRows','csv');
    console.log(w,'downloaded whole JSON and CSV from overdue');
    const other=await open(w,h);
    const target=controls(other,w);
    assert.equal(await state(other),null);
    await target.act('#filesButton');
    const upload=async file=>{
      const chosen=other.waitForEvent('filechooser');
      await target.act('#importWork');
      await (await chosen).setFiles(file);
    };
    await upload(json);
    await waitFor(other,2);
    assert.deepEqual(await state(other),returned);
    await other.reload();
    await target.act('#undo');await waitFor(other,1);
    assert.deepEqual((await state(other)).loans,original.loans);
    await target.act('[data-asset="T-005"]');await waitFor(other,2);
    assert.equal((await state(other)).loans[0].items[0].returnedOn,null);
    await target.act('[data-asset="T-002"]');await waitFor(other,3);
    await target.act('[data-view="returned"]');
    assert.equal(await other.locator('[data-loan="L-009"]').count(),1);
    console.log(w,'fresh JSON import, reload undo, continue through partial to completed passed');
    const prev=await state(other);const bad=structuredClone(sample);bad.loans[0].items.push({assetId:'T-006',returnedOn:null});
    await target.act('#filesButton',true);
    await upload({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bad))});
    await other.locator('#fileError').waitFor({state:'visible'});
    assert.deepEqual(await state(other),prev);
    console.log(w,'duplicate-out import rejected, previous records preserved');
    await other.context().close();
    }catch(e){console.error('FAIL',w,e.message,e.stack?.split('\n').slice(-3).join('\n'),'focus',await active(p));await shot(p,pass+'-failed-'+w);process.exitCode=1;}
    await p.context().close();
  }
});
