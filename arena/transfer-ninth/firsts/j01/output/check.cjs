require('./run.cjs')(async({page:p,phone,width,height,act,assert,fs})=>{
 const loc=s=>p.locator(s);
 const text=s=>loc(s).innerText();
 const value=s=>loc(s).inputValue();
 const button=a=>'[data-do="'+a+'"]';
 const tab=t=>'[data-section="'+t+'"]';
 const row=(n,op)=>'[data-i="'+n+'"] '+button(op);
 const go=async s=>{
   if(phone) return act(s);
   const target=loc(s);
   for(let n=0;n<125;n++){
     if(await target.evaluate(el=>el===document.activeElement))return p.keyboard.press('Enter');
     await p.keyboard.press('Tab');
   }
   throw Error('Cannot reach by tab: '+s);
 };
 const checkWidth=async stage=>{
  const over=await p.evaluate(()=>Math.max(document.body.scrollWidth,document.documentElement.scrollWidth)-innerWidth);
  assert.equal(over,0,'horizontal overflow '+stage);
  if(await loc('dialog').isVisible())assert.equal(await loc('dialog').evaluate(el=>el.scrollWidth-el.clientWidth),0,'dialog overflow '+stage);
 };
 const edit=async (s,v)=>{
  if(phone){await act(s);await loc(s).fill(v);await p.keyboard.press('Enter');}
  else {
    await loc(s).focus();
    await p.keyboard.press('Control+a');await p.keyboard.type(v);await p.keyboard.press('Enter');
  }
 };
 const dl=async()=>{
  const promise=p.waitForEvent('download');
  await act(button('export'));
  const d=await promise;
  return JSON.parse(fs.readFileSync(await d.path(),'utf8'));
 };
 const imp=async data=> {
   await p.setInputFiles('#file',{name:'plan.json',mimeType:'application/json',buffer:Buffer.from(typeof data==='string'?data:JSON.stringify(data))});
 };
 const source=name=>JSON.parse(fs.readFileSync('input/inputs/'+name+'.json'));
 assert.deepEqual(await p.evaluate(()=>[innerWidth,innerHeight]),[width,height]);
 assert.deepEqual(await dl(),source('breakwater'));
 assert.equal(await text('#ends'),'224');
 assert.equal(await text('#length'),'265 cm');
 assert.equal(await text('#total'),'593.60 m');
 assert.equal(await text('#width'),'28 cm');
 await checkWidth('home');
 await go('#plans');
 await checkWidth('plans');
 await go('[data-do=open][data-index="1"]');
 assert.deepEqual(await dl(),source('dusk'));
 assert.equal(await text('#width'),'21.6 cm');
 assert.equal(await text('#length'),'210 cm');
 assert.equal(await text('#total'),'226.80 m');
 if(phone) await act(tab('stock'));
 assert.match(await text('#inventory'),/3.60 short/);
 assert.match(await text('#inventory'),/I07/); assert.match(await text('#inventory'),/I09/);
 await act('#showAll');
 assert.equal(await loc('#inventory tr').count(),8);
 await checkWidth('all stock');
 if(phone)await act(tab('stripes'));
 console.log('sample exports, length, width, lots, all stock pass',width);
 await go('[data-do=rename]');
 await edit('#name','Studio 2');
 await go(tab('setup'));
 await checkWidth('setup');
 for(const [k,n] of Object.entries({pieces:3,endsPerCm:6.25,clothCm:50.5,takeUpPct:5,gapCm:2.5,loomCm:20})) await edit('#'+k,String(n));
 assert.equal(await text('#length'),'185 cm');
 await go(tab('stripes'));
 await edit('#repeat','3');
 await edit('#ends0','11');
 assert.equal(await text('#ends'),'168');
 await go(row(0,'yarn'));
 await checkWidth('picker');
 await go('[data-yarn="F04"]');
 await go('[data-i="0"] .more');
 await go(button('duplicate'));
 assert.equal(await loc('#rows li').count(),7);
 await go('[data-i="1"] .more'); await go(button('down'));
 assert.equal(await value('#ends1'),'15');
 if(!phone){
   await p.keyboard.press('ArrowUp');assert.equal(await value('#ends1'),'11');
   await p.keyboard.press('ArrowDown');assert.equal(await value('#ends1'),'15');
 }
 await go('[data-i="2"] .more'); await go(button('delete'));
 await go(button('add'));
 await edit('#newEnds','7');
 await go('[data-yarn="T11"]');
 assert.equal(await value('#ends6'),'7');
 const original=await dl();
 assert.deepEqual(original.stripes.slice(0,2),[{yarn:'F04',ends:11},{yarn:'F04',ends:15}]);
 assert.deepEqual(original.stripes.at(-1),{yarn:'T11',ends:7});
 assert.equal(original.name,'Studio 2');assert.equal(original.pieces,3);
 assert.equal(original.endsPerCm,6.25);
 await act(button('reverse'));
 assert.equal(await value('#ends0'),'7');
 if(phone)await act('#undo');else await p.keyboard.press('Control+z');
 assert.deepEqual(await dl(),original);
 if(phone)await act('#redo');else await p.keyboard.press('Control+Shift+z');
 assert.equal(await value('#ends0'),'7');
 await act('#undo');
 await p.reload();await p.waitForSelector('#rows li');
 assert.deepEqual(await dl(),original);
 console.log('edit all setup, name, repeat, ends, yarn, move, duplicate, delete, insert, reverse, undo, redo, reload pass',width);
 await act('#plans');await act('[data-do=open][data-index="0"]');
 assert.deepEqual(await dl(),source('breakwater'));
 await act('#plans');await act('[data-do=open][data-index="1"]');
 assert.deepEqual(await dl(),original);
 for (const bad of ['{', {...original,repeat:0}, {...original,schema:'reed-warp/2'}, {...original,stripes:[]},{...original,stripes:[{yarn:'Z99',ends:1}]},{...original,stripes:[{yarn:'I09',ends:1.5}]}]){
   await imp(bad);
   await p.waitForSelector('#importError:not(:empty)');
   await act(button('close'));
   assert.equal(await value('#name'),original.name);
 }
 assert.deepEqual(await dl(),original);
 await imp(original);
 await p.waitForSelector('#notice:not([hidden])');
 assert.deepEqual(await dl(),original);
 await act('#plans');assert.equal(await loc('.plan').count(),3);await act(button('close'));
 await act(button('sheet'));await checkWidth('sheet');
 const printed=await text('#content');
 assert.match(printed,/Studio 2/);assert.match(printed,/185 cm/);assert.match(printed,/6.25 ends\/cm/);
 await p.pdf({path:'output/print-'+width+'.pdf',format:'A4'});
 await p.evaluate(()=>{window.print=()=>{window.didPrint=true}});
 await act(button('print'));assert.equal(await p.evaluate(()=>window.didPrint),true);
 console.log('switch, invalid JSON/schema/code/count rejection, import roundtrip, winding sheet, Print action pass',width);
 await act('#plans');await act(button('new'));
 assert.equal(await loc('.stripe').count(),1);
 await edit('#name','My plan');
 await edit('#ends0','0');assert.equal(await value('#ends0'),'8');
 await edit('#repeat','1.5');assert.equal(await value('#repeat'),'1');
 await act('[data-i="0"] [data-do=inc]');assert.equal(await value('#ends0'),'9');
 await act('#undo');assert.equal(await value('#ends0'),'8');
 await edit('#ends0','21');assert.ok(await loc('#redo').isDisabled());
 await act('#cloth');await act('[data-yarn=R03]');
 assert.equal((await dl()).stripes[0].yarn,'R03');
 console.log('new plan, invalid edits, stepper, redo invalidation, interactive preview pass',width);
});
