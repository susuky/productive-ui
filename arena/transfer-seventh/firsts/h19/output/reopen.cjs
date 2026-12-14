require('./harness.cjs')(async({create,snap,fs,path,assert})=>{
 const src=JSON.parse(fs.readFileSync('input/ledger.json'));
 let p=await create();
 const loc=s=>p.locator(s);
 const field=async s=>loc(s).innerText();
 const key=k=>p.keyboard.press(k);
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('tandem:')))));
 const history=async()=> (await state()).history.length;
 const goto=async(s,back=false)=>{
  for(let i=0;i<50;i++){
    if(await p.evaluate(selector=>document.activeElement.matches(selector),s))return;
    await key(back?'Shift+Tab':'Tab');
  }
  throw new Error('Tab did not reach '+s+' from '+await p.evaluate(()=>document.activeElement.outerHTML.slice(0,90)));
 };
 async function press(s,back=false){await goto(s,back);await key('Enter');}
 async function type(s,text,back=false){await goto(s,back);await key('Control+a');await key('Backspace');if(text)await p.keyboard.type(text);}
 async function search(side,text,back=false){await type('#'+side+'-search',text,back);}
 async function choose(side,group,index=0){
  await search(side,group);await key('ArrowDown');
  for(let i=0;i<index;i++)await key('ArrowDown');
  await key('Space');
 }
 async function status(side,v){
  const s='#'+side+'-filter';
  await goto(s);await key('Home');const ix=['all','remaining','Open','Partial','Full'].indexOf(v);assert(ix>=0);
  for(let i=0;i<ix;i++)await key('ArrowDown');
  assert.equal(await loc(s).inputValue(),v);
 }
 async function submit(amount){
  await type('#amount',amount);await key('Enter');
 }
 async function checkRejected(amount,pattern){
  const original=await state();
  await submit(amount);
  assert.match(await field('#alert'),pattern);
  assert.deepEqual(await state(),original);
 }
 async function savedFile(button,name){
  await goto(button);
  const pending=p.waitForEvent('download');await key('Enter');
  const f=await pending;const dst=path.resolve('output',name);await f.saveAs(dst);
  return fs.readFileSync(dst,'utf-8');
 }
 async function openFile(name){
  await goto('#open');await p.waitForTimeout(450);
  const chooser=p.waitForEvent('filechooser');await key('Enter');await (await chooser).setFiles('output/'+name);
 }

 const json = JSON.parse(fs.readFileSync('output/handoff.json','utf8'));
 p.on('console',entry=>console.log('Browser',entry.text()));
 await p.evaluate(()=>{
  ['click','focusin','change','keydown'].forEach(type=>document.addEventListener(type,e=>console.log(type,e.key,e.target.id||e.target.dataset.id||e.target.tagName),true));
 });
 await openFile('handoff.json');await p.waitForSelector('#undo:not(:disabled)');
 assert.deepEqual(await state(),json);
 await press('#undo');
 await submit('.01');assert.equal(await field('#allocated'),'$1,163.75');
 await snap(p,'debug-open');
  const continued=await state();
 await openFile('handoff.json');await p.waitForSelector('#replace[open]');await key('Escape');
 assert.deepEqual(await state(),continued);
 await openFile('handoff.json');await p.waitForSelector('#replace[open]');await press('#replace button[value="open"]');
 await p.waitForSelector('#replace',{state:'hidden'});await p.waitForFunction(()=>document.getElementById("allocated").textContent==="$1,223.74");assert.deepEqual(await state(),json);
 await snap(p,'desktop-reopened');
 await p.context().close();
 console.log('PASS Fresh browser context imported actual download. Undo last match, continue by a cent, cancel or confirm replacement of existing workspace.');
});
