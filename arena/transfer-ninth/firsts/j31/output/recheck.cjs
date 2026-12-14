const check=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
const basePlan=JSON.parse(fs.readFileSync('input/inputs/breakwater.json','utf-8'));
const dusk=JSON.parse(fs.readFileSync('input/inputs/dusk.json','utf-8'));
check(async({page,shot,width,touch})=>{
 const l=s=>page.locator(s), act=async s=>touch?l(s).tap():l(s).click(), text=s=>l(s).innerText();
 const fill=async(s,v)=>{await act(s);await l(s).fill(v);await l(s).press('Enter')};
 const val=s=>l(s).inputValue();
 const size=()=>page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]);
 const tab=async t=>{if(touch)await act('[data-tab="'+t+'"]')};
 const menu=async()=>{if(touch)await act('#actions')};
 const importFile=async p=>{
   await menu();
   const chooser=page.waitForEvent('filechooser');
   await act(touch?'#import':'[data-upload]');
   await (await chooser).setFiles({name:'plan.json',mimeType:'application/json',buffer:Buffer.from(typeof p==='string'?p:JSON.stringify(p))});
 };
 const exported=async()=>{
   await menu();
   let d=page.waitForEvent('download');
   await act(touch?'#export':'[data-download]');
   const file=await d;return JSON.parse(fs.readFileSync(await file.path(),'utf-8'));
 };
 const row=i=>'[data-row="'+i+'"] ';
 const count=()=>l('.stripe').count();
 const ready=()=>l('.stripe').first().waitFor();
 await ready();assert.deepEqual(await size(),[width,touch?(width===320?480:640):900,width]);
 assert.equal(await text('#currentName'),'Breakwater');
 assert.match(await text('#width'),/28 cm/);assert.match(await text('#length'),/265 cm/);
 assert.match(await text('#ends'),/224/);assert.match(await text('#total'),/593.60 m/);
 await tab('stock');
 const stat=await text('#stockList');assert.match(stat,/3.20\s+short/);assert.match(stat,/233.20/);
 if(width===320)await shot('stock2');
 await tab('stripes');console.log('Baseline verified');
 await act(row(1)+'.stepper [data-step="1"]');
 assert.equal(await val(row(1)+'input'),'13');
 if(touch){await act('#undo');await act('#redo')}else{await page.keyboard.press('Control+z');await page.keyboard.press('Control+Shift+z')}
 assert.equal(await val(row(1)+'input'),'13');
 await act('#undo');assert.equal(await val(row(1)+'input'),'12');
 await act('#add');assert.equal(await count(),7);
 await l(row(6)+'select').selectOption('I09');
 await fill(row(6)+'input','7');
 await act(row(6)+'.raise');assert.equal(await val(row(5)+'select'),'I09');
 await act(row(5)+'.lower');
 if(touch){await act(row(6)+'.options');await act('[data-act="duplicate"]')}else await act(row(6)+'.duplicate');
 assert.equal(await count(),8);assert.equal(await val(row(7)+'select'),'I09');assert.equal(await val(row(7)+'input'),'7');
 if(touch){await act(row(6)+'.options');await act('[data-act="remove"]')}else await act(row(6)+'.remove');
 assert.equal(await count(),7);await act('#undo');assert.equal(await count(),8);
 await fill(row(7)+'input','0');assert.equal(await val(row(7)+'input'),'7');
 await fill('#repeat','2');
 await tab('setup');
 for(const [key,value] of Object.entries({endsPerCm:5.5,pieces:2,clothCm:50,takeUpPct:7,gapCm:3,loomCm:30})){
    await fill('#'+key,String(value));
 }
 assert.equal(await text('#length'),'140 cm');
 if(width===390)await shot('setup2');
 await menu();await act(touch?'#editName':'#rename');await fill('#newName','Warp <A> & B');
 assert.equal(await text('#currentName'),'Warp <A> & B');
 const edited=await exported();assert.equal(edited.stripes.length,8);
 assert.equal(edited.name,'Warp <A> & B');assert.equal(edited.repeat,2);
 assert.deepEqual(edited.stripes.slice(-2),[{yarn:'I09',ends:7},{yarn:'I09',ends:7}]);
 console.log('Stripe, ordering, count, setup, rename and JSON verified');
 await page.reload();await ready();assert.deepEqual(await exported(),edited);
 await act('#plans');await act('[data-plan="1"]');
 assert.deepEqual(await exported(),dusk);assert.equal(await text('#length'),'210 cm');
 assert.match(await text('#width'),/21.6 cm/);
 await act('#plans');await act('[data-plan="0"]');assert.deepEqual(await exported(),edited);
 console.log('Reload and switching verified');
 await importFile({...edited,stripes:[{yarn:'X01',ends:7}]});
 await l('#again').waitFor();assert.match(await text('.importError'),/X01/);await act('#close');
 await importFile('{broken');await l('#again').waitFor();await act('#close');
 await importFile({...basePlan,repeat:0});await l('#again').waitFor();await act('#close');
 assert.deepEqual(await exported(),edited);
 await importFile(basePlan);await l('#currentName').getByText('Breakwater').waitFor();
 assert.deepEqual(await exported(),basePlan);
 await act('#sheet');assert.match(await text('#printContent'),/3.20/);
 console.log('Paper width (client/scroll)',await l('#paper').evaluate(e=>[e.clientWidth,e.scrollWidth]));
 if(!touch){
  await page.pdf({path:'output/checked.pdf',format:'A4',printBackground:true});
 }
 await act('#back');
 if(!touch){
  await page.pdf({path:'output/editor2.pdf',format:'A4',printBackground:true});
 }
 await act('#plans');await act('#new');await fill('#newName','Summer');
 assert.equal(await text('#currentName'),'Summer');assert.equal(await count(),1);
 await fill(row(0)+'input','12');const summer=await exported();assert.equal(summer.stripes[0].ends,12);
 const canvas=await l('#cloth').boundingBox();if(touch)await page.touchscreen.tap(canvas.x+10,canvas.y+10);else await page.mouse.click(canvas.x+10,canvas.y+10);
 assert.equal(await l('.stripe.selected').count(),1);
 console.log('Import, rejection, print preview, new plan, canvas verified',await size());
});

