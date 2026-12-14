const fs=require('node:fs'),assert=require('node:assert/strict');
const sample=require('../input/sample.json');
const dir='output/'+process.argv[2];fs.mkdirSync(dir,{recursive:true});
const note='Café "Aux clés", façade\n雨天先擦乾。 Étui nº 3';
const log=(...s)=>console.log(new Date().toISOString(), ...s);
require('./browser.cjs')(async (fresh,url,legacy)=>{
 for(const [w,h] of [[1440,900],[320,480],[390,640]]){
  const touch=w<500, key=touch?'tap':'keyboard';
  let p;
  const active=async q=>p.locator(q).evaluate(el=>el===document.activeElement);
  async function tab(q,reverse=false){
   for(let i=0;i<45;i++){
    if(await active(q))return;
    await p.keyboard.press(reverse?'Shift+Tab':'Tab');
   }
   throw Error('Keyboard could not reach '+q+' focus '+await p.evaluate(()=>document.activeElement.outerHTML.slice(0,180)))
  }
  const act=async (q,reverse=false)=>{
   if(touch){await p.tap(q);return}
   await tab(q,reverse);await p.keyboard.press('Enter');
  };
  async function fill(q,value){
   if(touch)await p.tap(q);else await tab(q);
   await p.keyboard.press('Control+a');
   if(!value) await p.keyboard.press('Backspace');else await p.keyboard.insertText(value);
  }
  async function category(view){
   if(touch) {
    await p.tap('#view');await p.selectOption('#view',view);
   } else await act('[data-view='+view+']');
  }
  async function download(q,name){
   const [file]=await Promise.all([p.waitForEvent('download'),act(q)]);
   const path=dir+'/'+w+'-'+name;
   await file.saveAs(path);
   return path;
  }
  const files=()=>act('#filesButton');
  const close=()=>touch?p.tap('#files [data-close]'):p.keyboard.press('Escape');
  async function copy(name,csv=false){
   await files();
   const json=JSON.parse(fs.readFileSync(await download('#exportWork',name+'.json'),'utf8'));
   if(csv)await download('#exportRows',name+'.csv');
   await close();
   return json;
  }
  async function upload(src){
   const [chooser]=await Promise.all([p.waitForEvent('filechooser'),act('#importWork')]);
   await chooser.setFiles(src);
  }
  const count=async n=>assert.equal(await p.locator('#loans tr').count(),n);
  const editorClosed=async()=>p.waitForSelector('#editor',{state:'hidden'});
  const checkDraft=async()=> {
   assert.equal(await p.locator('#note').inputValue(),note);
   assert.equal(await p.locator('#due').inputValue(),'2026-12-28');
   assert.equal(await p.locator('#basket .item').count(),2);
   assert.match(await p.locator('#member').innerText(),/M-007/);
  }
  const cmdNew=async()=>touch?act('#newLoan'):p.keyboard.press('Alt+n');
  const undo=async()=>touch?act('#undo'):p.keyboard.press('Alt+z');
  const chooseId=async id=>{
   await fill('#find',id);
   if(touch) await act('[data-id='+id+']');
   else await p.keyboard.press('Enter');
  }
  const screenshot=async name=>p.screenshot({path:dir+'/'+w+'-'+name+'.png'});
  try{
   legacy(true);
   p=await fresh(w,h);
   const actual=await p.evaluate(()=>({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,lang:navigator.language,touch:navigator.maxTouchPoints>0}));
   assert.deepEqual(actual,{width:w,height:h,dpr:1,lang:'en-US',touch});log(w,key,actual);
   await act('#newLoan');await act('#member');await fill('#find','M-012');await act('#results button');
   await act('#asset');await fill('#find','T-023');await act('#results button');
   await fill('#note','élément hérité');await act('#submitLoan');await editorClosed();
   const original=await copy('original');
   assert.equal(original.loans[0].memberId,'M-012');
   assert.deepEqual(original.loans.slice(1),sample.loans);
   legacy(false);await p.reload();
   assert.deepEqual(await copy('upgraded'),original);log(w,'legacy single loan preserved on same HTTP path');
   await undo();assert.deepEqual(await copy('restored'),sample);log(w,'undo restores exact sample');
   await category('overdue');await count(2);
   await category('partial');await count(1);
   await category('returned');await count(2);
   await category('all');await count(8);
   await fill('#search','Pena');await count(1);
   await fill('#search','T-001');await count(1);
   await fill('#search','jamie');await count(2);
   await fill('#search','blue dust');await count(1);
   log(w,'status and accent, asset, member, note filters');
   await cmdNew();
   assert.equal(await p.locator('#submitLoan').isDisabled(),true);
   await fill('#find','jamie');
   assert.equal(await p.locator('#results button').count(),2);
   if(touch)await act('[data-id=M-001]');
   else {await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter')}
   await fill('#find','cordless drill');
   assert.equal(await p.locator('#results button').count(),3);
   assert.equal(await p.isDisabled('[data-id=T-001]'),true);
   if(touch){
    await act('[data-id=T-002]');await act('[data-id=T-003]');await act('[data-id=T-003]');
   } else {await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter')}
   await chooseId('T-003');await chooseId('T-008');
   if(touch)await act('#review');
   assert.equal(await p.locator('#basket .item').count(),3);
   await act('#basket button[aria-label*="T-008"]');
   await p.fill('#due','2026-12-28'); await fill('#note',note);
   await act('#member');await chooseId('M-007');
   await checkDraft();
   log(w,'duplicate names and ID lookup, unavailable T-001, basket correction and member change retained date/note');
   await p.fill('#due','2026-12-13');
   await act('#submitLoan');
   assert.equal(await p.isVisible('#editor'),true);
   assert.equal(await p.locator('#due').evaluate(el=>el.validity.rangeUnderflow),true);
   const draftPage=p; p=await draftPage.context().newPage();await p.goto(url);
   assert.deepEqual(await copy('invalid-unchanged'),sample);
   await p.close();p=draftPage;await p.bringToFront();
   await p.fill('#due','2026-12-28');await checkDraft();
   if(touch)await act('#submitLoan');else await p.keyboard.press('Control+Enter');
   await editorClosed();
   assert.match(await p.locator('#loan-L-009').innerText(),/M-007/);
   const expected=structuredClone(sample);
   expected.loans.unshift({id:'L-009',memberId:'M-007',borrowedOn:sample.asOf,dueOn:'2026-12-28',note,items:['T-002','T-003'].map(assetId=>({assetId,returnedOn:null}))});
   expected.history.push({type:'checkout',loanId:'L-009'});
   assert.deepEqual(await copy('checkout'),expected);
   log(w,'invalid date left records intact, one checkout for two assets');
   await act('[data-asset-id=T-003]');
   expected.loans[0].items[1].returnedOn=sample.asOf;
   expected.history.push({type:'return',loanId:'L-009',assetId:'T-003'});
   await p.reload();
   await category('partial');await count(2);
   await fill('#search','M-007');await count(2);
   await fill('#search','T-003');await count(1);
   assert.deepEqual(await copy('transfer',true),expected);
   log(w,'one item returned, reopened, partial filter narrowed to one, full exports');
   await cmdNew();await chooseId('M-002');await chooseId('T-003');
   if(touch)await act('#review');await act('#submitLoan');await editorClosed();
   assert.equal(await p.locator('#loan-L-010 .item').count(),1);
   await p.reload();await undo();assert.deepEqual(await copy('undo-next'),expected);
   log(w,'next member single tool reloan, undo after reopening');
   await p.context().close();p=await fresh(w,h);
   await files();await upload(dir+'/'+w+'-transfer.json');
   await p.waitForSelector('#files',{state:'hidden'});
   await p.reload();
   assert.deepEqual(await copy('imported'),expected);
   await act('[data-asset-id=T-002]');await category('returned');await count(3);
   await undo();assert.deepEqual(await copy('undo-completion'),expected);
   await undo();assert.deepEqual(await copy('undo-return'),JSON.parse(fs.readFileSync(dir+'/'+w+'-checkout.json')));
   await p.reload();await undo();assert.deepEqual(await copy('undo-checkout'),sample);
   log(w,'clean import, finish partial loan, undo completion, prior return and entire checkout after reload');
   const bad=structuredClone(sample);bad.loans[0].items.push({assetId:'T-001',returnedOn:null});
   await files();await upload({name:'overlap.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bad))});
   await p.waitForSelector('#fileError:not(:empty)');await close();await p.reload();
   assert.deepEqual(await copy('invalid-import'),sample);
   log(w,'overlapping loan rejected without changing records');
  }catch(e){
   log(w,'FAILED',e.message,await p.evaluate(()=>[document.activeElement?.outerHTML?.slice(0,150),document.querySelector('dialog[open]')?.id]));
   await screenshot('failure');console.error(e);process.exitCode=1;
  }finally{await p.context().close()}
 }
})
