import {exercise} from './exercise.mjs';
import {readFileSync} from 'node:fs';
await exercise(async({p,id,click,shot,paste,read,current,fixture,width,height,mobile,assert,url,ctx})=>{
 await shot('cold');
 const panel=id('export-dialog');
 const btn=name=>panel.getByRole('button',{name,exact:true});
 const svg=p.locator('#export-panel svg');
 const rows=()=>svg.locator('text').allTextContents();
 const chars=panel.getByLabel('character set',{exact:true}), wrap=panel.getByLabel('wrap',{exact:true});
 const info=()=>p.evaluate(()=>Array.from(document.querySelectorAll('#export-panel, #export-panel button, #export-panel select, #export-panel svg')).map(e=>{
   let {x,y,width,height}=e.getBoundingClientRect();
   return [e.getAttribute('aria-label')||e.tagName,...[x,y,width,height].map(Math.round),e.clientWidth,e.scrollWidth];
 }));
 const trigger=id('export-button');
 await click(trigger);
 await click(btn('SVG preview'));
 assert(await btn('download SVG').isDisabled());
 await click(trigger);
 await paste(fixture);
 assert.equal(await current(),fixture);
 if(mobile)await click(trigger);
 else{
   for(let i=0;i<20&&!await trigger.evaluate(e=>document.activeElement===e);i++)await p.keyboard.press('Tab');
   assert(await trigger.evaluate(e=>document.activeElement===e));
   await p.keyboard.press('Enter');
 }
 await shot('text');
 if(!mobile){
   await p.keyboard.press('Tab');
   console.log('focus',await p.evaluate(()=>document.activeElement.outerHTML.slice(0,100)));
   await p.keyboard.press('Space');
 }else await click(btn('SVG preview'));
 await svg.waitFor();
 await shot('svg');
 console.log('geometry',width,await info());
 assert.equal((await rows()).join('\n'),fixture);
 await click(btn("1:1"));
 await shot('actual');
 await click(btn("fit"));
 if(mobile){
   await click(p.getByText('character set',{exact:true}));
   await chars.selectOption('basic');
   await click(p.getByText('wrap',{exact:true}));
   await wrap.selectOption('backticks');
 }else{
   await p.keyboard.press('Shift+Tab');
   await p.keyboard.press('Home');
   await p.keyboard.press('Shift+Tab');
   await p.keyboard.press('End');
   assert.equal(await chars.inputValue(),'basic');
   await p.keyboard.press('Tab');
   await p.keyboard.press('End');
   assert.equal(await wrap.inputValue(),'semicolon');
 }
 await shot('wrapped');
 const converted=(await rows()).join('\n');
 console.log(width,converted);
 await click(btn('text'));
 await click(p.getByText('[preview]',{exact:true}));
 assert.equal(await id('export-text').textContent(),converted);
 await click(id('copy-to-clipboard'));
 assert.equal(await read(),converted);
 await click(btn('SVG preview'));
 const download=p.waitForEvent('download');
 if(mobile)await click(btn('download SVG'));
 else{
   for(let i=0;i<4;i++)await p.keyboard.press('Tab');
   assert(await btn('download SVG').evaluate(e=>document.activeElement===e));
   await p.keyboard.press('Enter');
 }
 const d=await download;
 const fname='sample-'+width+'.svg';
 await d.saveAs('output/'+fname);
 console.log('Downloaded',d.suggestedFilename(),width);
 assert.equal(await d.failure(),null);
 const xml=readFileSync('output/'+fname,'utf8');
 assert(xml.includes('data:font/woff2;base64,'));
 console.log(xml.slice(0,550));
 const file=await ctx.newPage();
 await file.goto(url+fname);
 await file.evaluate(()=>document.fonts.ready);
 assert.equal(await file.locator('parsererror').count(),0);
 assert.equal((await file.locator('text').allTextContents()).join('\n'),converted);
 assert.equal(await file.locator('script,image,foreignObject').count(),0);
 console.log('offline',width,await file.evaluate(()=>[document.contentType,...Array.from(document.fonts).map(f=>[f.family,f.status]),document.documentElement.getAttribute('viewBox')]));
 await file.locator('svg').screenshot({path:'output/reopened-'+width+'.png'});
 await file.close();
 if(mobile)await click(trigger);
 else{
   await p.keyboard.press('Escape');
   assert(await trigger.evaluate(e=>document.activeElement===e));
 }
 assert.equal(await current(),fixture);
 await p.reload();
 await p.locator('#ascii-canvas').waitFor();
 assert.equal(await current(),fixture);
 await click(trigger);
 await click(btn('SVG preview'));
 assert.equal((await rows()).join('\n'),converted);
 await chars.selectOption('extended');await wrap.selectOption('none');
 assert.equal((await rows()).join('\n'),fixture);
 await click(trigger);
 await click(p.getByTitle('Undo'));
 console.log(width,'all checks OK');
});
