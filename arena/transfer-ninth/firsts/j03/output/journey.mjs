import {run, example} from './browser.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const prefix=process.argv[2]||'journey';
const sample='┌─────────────────────────────┐\n│ API  <db> & "queue"         │\n│                             ├──►\n└─────────────────────────────┘\n\n  A  B   < & >  café  Ω   終';
const repr=svg=>svg.locator('text').allTextContents().then(x=>x.join('\n'));
await run(async({width,height,page,context,mobile,id,press,shot,paste,origin})=>{
 const modal=id('svg-preview'),open=id('preview-svg'),save=id('download-svg'),close=modal.getByRole('button',{name:'Close SVG preview'});
 const key=k=>page.keyboard.press(k);
 async function tabTo(locator) {
   for(let i=0;i<22;i++){
    if(await locator.evaluate(n=>n===document.activeElement))return;
    await key('Tab');
   }
   throw Error('could not tab to '+locator);
 }
 const activate=async loc=>{if (mobile) return loc.tap();await tabTo(loc);await key('Enter')};
 async function getNativeText(){return page.evaluate(()=>window.__asciiflow__.getCommittedText())}
 async function readDownload(edge, tag){
   const [down]=await Promise.all([page.waitForEvent('download'),(async()=>{
     if(mobile){
      const bounds=await save.boundingBox();
      await page.touchscreen.tap(Math.floor(bounds.x+(edge==='left'?4:bounds.width-4)),Math.round(bounds.y+bounds.height/2));
     }else await activate(save)
   })()]);
   const name=down.suggestedFilename(),file='output/'+prefix+'-'+tag+'-'+width+'.svg';
   await down.saveAs(file);
   const xml=fs.readFileSync(file,'utf8');
   const parsed=await page.evaluate(s=>{
    const d=new DOMParser().parseFromString(s,'image/svg+xml'),root=d.documentElement;
    return {root:root.localName,ns:root.namespaceURI,errors:d.querySelector('parsererror')?.textContent,unsafe:d.querySelectorAll('script,foreignObject,image,use').length,rows:[...d.querySelectorAll('text')].map(t=>t.textContent),box:root.getAttribute('viewBox')};
   },xml);
   assert.equal(parsed.errors,undefined);assert.equal(parsed.root,'svg');assert.equal(parsed.ns,'http://www.w3.org/2000/svg');assert.equal(parsed.unsafe,0);
   assert.equal(parsed.rows.join('\n'),await repr(modal));
   console.log(tag,name,'viewBox',parsed.box,'rows',parsed.rows.length);
   return {file,name,rows:parsed.rows,xml};
 }
 await page.reload();await page.locator('canvas').waitFor();
 try{
 await activate(id('export-button'));await activate(open);await modal.waitFor();
 assert(await save.isDisabled());assert.equal(await modal.locator('svg').count(),0);
 if(width===320)await shot(prefix+'-blank');
 if(mobile)await close.tap();else await key('Escape');
 await modal.waitFor({state:'hidden'});
 await press(id('export-button'));
 // Create a real touch mark and step through the resulting history.
 if(mobile){
   await press(id('tool-freeform'));await page.touchscreen.tap(64,height-65);assert.equal(await getNativeText(),'x');
   await press(page.getByTitle('Undo'));assert.equal(await getNativeText(),'');
   await press(page.getByTitle('Redo'));assert.equal(await getNativeText(),'x');
   await press(page.getByTitle('Undo'));await press(id('tool-boxes'));
   await paste(example);
 }else{
   await paste(example);await press(id('file-button'));
   await press(page.getByText('[new drawing]'));await page.locator('input').fill('API & events');await key('Enter');
   await page.waitForFunction(()=>window.__asciiflow__.getCommittedText()==='');
   await press(id('file-button'));await paste(sample);
 }
 const committed=await getNativeText();assert(committed.includes('API'));
 if(!mobile){
   await press(id('tool-select---move'));
   await page.mouse.move(693,424);await page.mouse.down();await page.mouse.move(802,504,{steps:4});await page.mouse.up();
   await key('Control+c');console.log('prior selection',await page.evaluate(()=>navigator.clipboard.readText()));
 }
 const state=()=>page.evaluate(()=>[window.__asciiflow__.getOffset(),window.__asciiflow__.getZoom(),window.__asciiflow__.getToolMode(),window.__asciiflow__.getCommittedText()]);
 const before=await state();
 await activate(id('export-button'));await shot(prefix+'-entry');
 await activate(page.getByRole('button',{name:'Preview text'}));assert.equal(await id('export-text').textContent(),committed);
 await activate(open);await modal.waitFor();await page.evaluate(()=>document.fonts.ready);
 assert.equal(await repr(modal),committed);
 if(width===320||!mobile)await shot(prefix+'-preview');
 const choices=modal.locator('select'), charset=choices.nth(0),wrapper=choices.nth(1);
 if(!mobile) {
   await tabTo(charset);await key('ArrowDown');assert.equal(await charset.inputValue(),'basic');
   await key('ArrowUp');assert.equal(await charset.inputValue(),'extended');
   await tabTo(wrapper);await key('ArrowDown');assert.equal(await wrapper.inputValue(),'star');
   await key('Home');assert.equal(await wrapper.inputValue(),'none');
   const t=modal.locator('text').nth(1);
   const point=await t.evaluate(n=>{const p=n.getExtentOfChar(3), m=n.getScreenCTM();return [m.e+(p.x+p.width*.5)*m.a,m.f+(p.y+p.height*.5)*m.d]});
   await page.mouse.dblclick(...point);
   const selection=await page.evaluate(()=>window.getSelection().toString());
   await key('Control+c');const selected=await page.evaluate(()=>navigator.clipboard.readText());
   console.log('preview selected',selection,selected);assert.equal(selected,'API');assert.equal(selection,'API');
   await key('Control+v');assert.deepEqual(await state(),before);
 }else{
   await modal.getByText('character set:',{exact:true}).tap();
   await charset.selectOption('basic');assert((await repr(modal)).startsWith('+---'));
   await charset.selectOption('extended');
 }
 const actual=await readDownload('left','original');
 assert.equal(actual.name,mobile?'asciiflow.svg':'API & events.svg');
 assert.equal(actual.rows.join('\n'),committed);
 if(!mobile)assert(actual.xml.includes('&lt;db&gt; &amp;'));
 await press(modal.getByRole('button',{name:'100%'}));
 const natural=await modal.locator('svg').evaluate(n=>[n.getBoundingClientRect().width,n.viewBox.baseVal.width]);
 assert.equal(natural[0],natural[1]);
 await wrapper.selectOption('star-filled');await charset.selectOption('basic');await press(modal.getByRole('button',{name:'fit'}));
 if(width===390)await shot(prefix+'-corrected');
 const revised=await readDownload('right','corrected');
 assert(revised.rows[1].startsWith(' * +----'));
 assert.equal(revised.rows.join('\n'),await id('export-text').textContent());
 if(mobile)await close.tap();else await key('Escape');
 await modal.waitFor({state:'hidden'});assert.deepEqual(await state(),before);
 if(!mobile)assert(await open.evaluate(el=>el===document.activeElement));
 await press(id('copy-to-clipboard'));assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),revised.rows.join('\n'));
 await press(id('export-button'));
 // Open the downloaded bytes in a separate document and select text there.
 const other=await context.newPage();
 await other.route(origin+'/download.svg',r=>r.fulfill({path:actual.file,contentType:'image/svg+xml'}));
 await other.goto(origin+'/download.svg');await other.evaluate(()=>document.fonts.ready);
 const metrics=await other.evaluate(()=>{
   const rows=[...document.querySelectorAll('text')];
   const box=document.documentElement.viewBox.baseVal;
   return {fonts:[...document.fonts].map(f=>f.status),inside:rows.every(t=>{const b=t.getBBox();return b.x>=0&&b.y>=0&&b.x+b.width<=box.width+.1&&b.y+b.height<=box.height+.1}),rows:rows.map(t=>t.textContent),width:box.width,height:box.height};
 });
 console.log('reopened font and bounds',metrics.fonts,metrics.inside);assert(metrics.fonts.includes('loaded'));assert(metrics.inside);assert.deepEqual(metrics.rows,actual.rows);
 if(!mobile){
   const t=other.locator('text').nth(1);
   const point=await t.evaluate(n=>{const p=n.getExtentOfChar(3),m=n.getScreenCTM();return [m.e+(p.x+p.width*.5)*m.a,m.f+(p.y+p.height*.5)*m.d]});
   await other.mouse.dblclick(...point);await other.keyboard.press('Control+c');
   const copied=await other.evaluate(()=>navigator.clipboard.readText());assert.equal(copied,'API');
   await other.keyboard.press('Control+a');assert.equal(await other.evaluate(()=>window.getSelection().toString()),committed);console.log('standalone select-all',JSON.stringify((await other.evaluate(()=>window.getSelection().toString())).slice(0,260)));
   await other.screenshot({path:'output/'+prefix+'-standalone.png',clip:{x:0,y:0,width:metrics.width,height:metrics.height}});
 }
 await other.close();await page.bringToFront();
 await press(page.getByTitle('Undo'));assert.equal(await getNativeText(),'');
 await press(page.getByTitle('Redo'));assert.equal(await getNativeText(),committed);
 await page.reload();await page.locator('canvas').waitFor();await page.waitForFunction(()=>window.__asciiflow__.getCommittedText().includes('API'));
 await press(id('export-button'));await press(open);
 assert.equal(await repr(modal),revised.rows.join('\n'));
 await press(close);await press(id('export-button'));
 if(!mobile){
   await press(id('file-button'));await press(page.getByText('default',{exact:true}));
   await page.waitForFunction(text=>window.__asciiflow__.getCommittedText()===text,example);
   assert.equal(await getNativeText(),example);
 }
 console.log('PASS',width,'empty, input, preview, correction, native downloads, separate SVG, undo/redo, reload and return');
 }catch(e){await shot(prefix+'-failure');throw e}
},[[1440,900],[320,480],[390,640]]);
