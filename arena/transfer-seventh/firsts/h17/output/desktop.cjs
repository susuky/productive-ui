const fs=require('node:fs');
const path=require('node:path');
require('./browser.cjs')(async ({page,assert,screen,state,sample,fileDownload,url})=>{
 const p=await page(1440,900,"original/index.html");
 const key=async k=>p.keyboard.press(k);
 let totalTabs=0;
 const tabTo=async selector=>{
   for(let i=0;i<65;++i){
     if(await p.evaluate(sel=>document.activeElement.matches(sel),selector)) return;
     await key('Tab');++totalTabs;
   }
   throw new Error('Unreachable by Tab: '+selector);
 };
 const activate=async selector=>{await tabTo(selector);await key('Enter')};
 const type=async (selector,value)=>{
   await tabTo(selector);await key('Control+a');
   if(value==='')await key('Backspace');
   else await p.keyboard.insertText(value);
 };
 const row=id=>'article[data-id="'+id+'"] ';
 const clip=id=>'.clip[data-region="'+id+'"] ';
 const selected=async id=>{
   assert.equal(await p.locator(row(id)+'.pick').getAttribute('aria-pressed'),'true');
   assert.equal(await p.locator(clip(id)+'.body').getAttribute('aria-pressed'),'true');
   assert.equal(await p.locator('#edit-id').innerText(),id);
 };
 const get=async id=>(await state(p)).regions.find(r=>r.id===id);
 const open=async (page,filename)=>{
   const chosen=page.waitForEvent('filechooser');
   if(page===p)await activate('#open');
   else await page.locator('#open').tap();
   await (await chosen).setFiles(filename);
   await page.getByText('Opened '+path.basename(filename),{exact:true}).waitFor();
 };
 // Exercise upgrade in one browser context and under one nested HTTP origin.
 await p.locator('#file').setInputFiles('output/starter-save.json');
 await p.getByText('Opened starter-save.json').waitFor();
 const old=await state(p);
 await p.goto(url);await p.locator('article').nth(5).waitFor();
 assert.deepEqual(await state(p),old);
 await selected('R06');
 await activate('#undo');
 assert.deepEqual(await get('R06'),old.history.at(-1).before);
 await key('Control+z');assert.deepEqual((await state(p)).regions,sample.regions);
 console.log('Restored exact original localStorage session and undid both legacy changes');
 await open(p,'input/session.json');
 await screen(p,'home-1440');
 await tabTo('#scale');await key('Shift+ArrowRight');
 assert.equal(await p.locator('audio').evaluate(a=>a.currentTime),1);
 await activate(clip('R02')+'.body');await selected('R02');
 await key('Shift+ArrowRight');
 assert.deepEqual(await get('R02'),{...sample.regions[1],startMs:4300,endMs:6200});
 await tabTo('.clip.selected .left');await key('ArrowLeft');
 assert.equal((await get('R02')).startMs,4299);
 await tabTo('.clip.selected .right');await key('ArrowRight');
 assert.equal((await get('R02')).endMs,6201);
 assert.equal((await state(p)).history.length,3);
 console.log('Keyboard seek, select, move and adjust endpoints by 1 ms');
 await activate(row('R02')+'.seek');
 assert.equal(await p.locator('audio').evaluate(a=>a.currentTime),4.299);
 await activate('#play');
 await p.waitForFunction(()=>document.querySelector('audio').currentTime>6.25);
 await key('Space');
 assert.equal(await p.locator('audio').evaluate(a=>a.paused),true);
 await activate('#preview');
 await p.waitForFunction(()=>!document.querySelector('audio').paused);
 const startingPoint=await p.locator('audio').evaluate(a=>a.currentTime);
 assert(startingPoint>=4.299&&startingPoint<4.55);
 await p.waitForFunction(()=>document.querySelector('audio').paused);
 assert.equal(await p.locator('audio').evaluate(a=>a.currentTime),6.201);
 console.log('Full playback past 6.201 and preview',startingPoint,'to 6.201');
 await activate(row('R03')+'.edit');await selected('R03');
 await type('#label','Edited bell, "Zoë"');
 await type('#note','East "Bell", Zoë\n喇叭');
 await type('#find','north');
 assert.equal(await p.locator('article').count(),1);
 assert.equal(await p.locator('#edit-id').innerText(),'R03');
 await activate(row('R02')+'.pick');
 await activate(clip('R03')+'.body');
 await p.reload();await p.locator('article').first().waitFor();
 assert.equal(await p.locator('#find').inputValue(),'north');
 assert.equal(await p.locator('#edit-id').innerText(),'R03');
 assert.equal(await p.locator('#label').inputValue(),'Edited bell, "Zoë"');
 assert.equal(await p.locator('#note').inputValue(),'East "Bell", Zoë\n喇叭');
 await type('#find','');await selected('R03');
 await activate(clip('R03')+'.body');await key('Shift+ArrowRight');
 assert.equal(await p.locator('#start').inputValue(),'9300');
 assert.equal(await p.locator('#label').inputValue(),'Edited bell, "Zoë"');
 console.log('Draft survived filter, changing selection, reload and waveform movement');
 const previous=await state(p);
 for(const [start,end] of [['-1','3000'],['1234','1234'],['5000','4900'],['2100','20001'],['1.5','2000'],['','2000']]){
   await type('#start',start);await type('#end',end);await activate('#submit');
   assert((await p.locator('#error').innerText()).length>0);
   assert.deepEqual(await state(p),previous);
 }
 console.log('Out of bounds, zero length, reversed, fractional and empty times left history and data untouched');
 await type('#start','5940');await type('#end','10607');await activate('#submit');
 const edited=await state(p);
 assert.deepEqual(edited.regions[2],{...sample.regions[2],startMs:5940,endMs:10607,label:'Edited bell, "Zoë"',note:'East "Bell", Zoë\n喇叭'});
 assert.deepEqual(edited.regions[1],previous.regions[1]);
 assert.deepEqual(edited.recording,sample.recording);
 await type('#find','north');
 assert.equal(await p.locator('article').count(),1);
 await screen(p,'filtered-1440');
 async function download(selector,filename) {
   const downloaded=p.waitForEvent('download');
   await activate(selector);
   const actual=await downloaded;
   assert.equal(actual.suggestedFilename(),filename);
   await actual.saveAs(path.resolve(__dirname,filename));
 }
 await download('#save','field-notes.json');await download('#csv','field-notes.csv');
 assert.deepEqual(JSON.parse(fs.readFileSync('output/field-notes.json','utf8')),edited);
 console.log('Downloaded full JSON and CSV from one visible match. Desktop Tab presses:',totalTabs);
 await p.close();
 const q=await page(390,640);
 assert.equal(await state(q),null);
 await open(q,'output/field-notes.json');
 assert.deepEqual(await state(q),edited);
 await q.locator('#undo').tap();
 assert.deepEqual(await state(q),previous);
 await q.locator(row('R03')+'.edit').tap();
 await q.locator('#end').fill('12001');await q.locator('#submit').tap();
 await q.reload();await q.locator('article').first().waitFor();
 assert.equal((await state(q)).regions[2].endMs,12001);
 await q.locator('#undo').tap();
 assert.deepEqual(await state(q),previous);
 console.log('Fresh touch browser opened the downloaded file, undid the transferred change, saved another region edit, reopened, and undid it');
 await q.close();
});

