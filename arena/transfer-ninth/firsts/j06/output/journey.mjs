import {tour,sample} from './browser.mjs';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import AxeBuilder from '@axe-core/playwright';
const label=process.argv[2]||'walk';
const diagram='┌───────────┐\n│ <API> & λ │───► "Ready"\n└───────────┘\n\n A    B   中';
async function download(page,context,action,expected,width,when,filename='default.svg'){
  const event=page.waitForEvent('download');
  await action();
  const download=await event;
  assert.equal(download.suggestedFilename(),filename);
  const source=await readFile(await download.path(),'utf8');
  const parsed=await page.evaluate(source=>{
    const doc=new DOMParser().parseFromString(source,'image/svg+xml');
    return [doc.documentElement.nodeName,doc.querySelector('parsererror')?.textContent,doc.querySelectorAll('image,foreignObject,script').length,Array.from(doc.querySelectorAll('text')).map(e=>e.textContent).join('\n')]
  },source);
  assert.equal(parsed[0],'svg');
  assert.equal(parsed[1],undefined);
  assert.equal(parsed[2],0);
  assert.equal(parsed[3],expected);
  assert.ok(source.includes('data:font/woff2;base64,'));
  assert.equal(source, await page.locator('#export-panel svg').evaluate(svg=>new XMLSerializer().serializeToString(svg)));
  if(when==='configured'){
    const stand=await context.newPage();
    await stand.goto('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source));
    await stand.evaluate(()=>document.fonts.ready);
    const info=await stand.evaluate(()=>{
      const svg=document.documentElement;
      const rows=Array.from(document.querySelectorAll('text'));
      getSelection().selectAllChildren(svg.querySelector('g'));
      return [getSelection().toString(),rows.every(el=>{
        const b=el.getBBox();return b.x>=0 && b.y>=0 && b.x+b.width<=+svg.getAttribute('width') && b.y+b.height<=+svg.getAttribute('height')
      }),document.fonts.check('20px ASCIIFlowExport'),svg.getAttribute('viewBox')];
    });
    console.log('standalone selection same',info[0]===expected,'contained',info.slice(1));
    assert.equal(info[0],expected);assert.ok(info[1]&&info[2]);
    if(width===1440){
      await stand.evaluate(()=>getSelection().removeAllRanges());
      const line=stand.locator('text').nth(1);
      const box=await line.boundingBox();
      await stand.mouse.move(box.x+1,box.y+box.height/2);
      await stand.mouse.down();
      await stand.mouse.move(box.x+box.width-1,box.y+box.height/2,{steps:10});
      await stand.mouse.up();
      console.log('mouse selected',await stand.evaluate(()=>getSelection().toString()));
      assert.ok((await stand.evaluate(()=>getSelection().toString())).includes('API'));
    }
    await stand.close();
    await page.bringToFront();
  }
  console.log('download checked',when,filename);
}

await tour(async ({page,context,width,height,mobile,shot,click,paste,committed,test})=>{
 const panel=test('export-dialog'), entry=test('export-button'), svg=test('preview-svg'), save=test('download-svg');
 const text=panel.getByRole('button',{name:'text',exact:true});
 const charset=panel.getByRole('combobox',{name:'character set'}),wrap=panel.getByRole('combobox',{name:'wrap'});
 const getRows=async()=> (await panel.locator('svg text').allTextContents()).join('\n');
 const key=k=>page.keyboard.press(k);
 const hasFocus=l=>l.evaluate(e=>e===document.activeElement);
 const copy=()=>page.evaluate(()=>navigator.clipboard.readText());
 if(mobile){
  await page.evaluate(()=>{window.trace=[];for(const type of ['pointerdown','pointerup','pointercancel','touchstart','touchend','click'])document.addEventListener(type,e=>trace.push([e.type,e.target.dataset.testid||e.target.id,e.clientX,e.clientY]),true)})
  await click(entry);await click(svg);
  assert.equal(await save.isDisabled(),true);
  await click(entry);
  let cdp=await context.newCDPSession(page);
  const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]});
  await touch('touchStart',55,244);
  for(let i=1;i<=8;i++){await touch('touchMove',55+18*i,244+10*i);await page.waitForTimeout(44)}
  await page.waitForTimeout(160);
  await touch('touchEnd');
  await cdp.detach(); await page.waitForTimeout(350);
  const box=await committed();assert.ok(box.includes('┌'));
  await click(entry); console.log('events',await page.evaluate(()=>window.trace));await click(svg);assert.equal(await getRows(),box);
  await download(page,context,()=>click(save,{position:{x:3,y:4}}),box,width,'touch-box');
  await click(entry);await click(page.getByTitle('Undo',{exact:true}));assert.equal(await committed(),'');
  await click(page.getByTitle('Redo',{exact:true}));assert.equal(await committed(),box);
  await click(page.getByTitle('Undo',{exact:true}));
 }
 await paste(diagram);
 const raw=await committed();
 assert.ok(raw.includes('<API> & λ'));
 if(mobile){await click(entry);await click(svg);await charset.selectOption('basic');await wrap.selectOption('hash')}
 else{
   for(let i=0;i<24 && !await hasFocus(entry);i++)await key('Tab');
   assert.ok(await hasFocus(entry)); await key('Enter');
   assert.ok(await hasFocus(text));await key('Tab');assert.ok(await hasFocus(svg)); await key('Space');
   await key('Tab');assert.ok(await hasFocus(charset));await key('End');
   await key('Tab');assert.ok(await hasFocus(wrap));await key('Home');
   for(let i=0;i<4;i++)await key('ArrowDown');
   await key('Tab');assert.ok(await hasFocus(save));
 }
 assert.equal(await charset.inputValue(),'basic');assert.equal(await wrap.inputValue(),'hash');
 const configured=await getRows();
 assert.ok(configured.includes('# | <API> & λ |---> "Ready"'));
 assert.equal(await committed(),raw);
 await page.waitForTimeout(220);
 await shot(label+'-configured');
 const saveBox=await save.boundingBox();
 await download(page,context,mobile?()=>click(save,{position:{x:saveBox.width-3,y:saveBox.height-4}}):()=>key('Enter'),configured,width,'configured');
 await click(text);await click(page.getByText('[preview]',{exact:true}));
 assert.equal(await test('export-text').textContent(),configured);await click(test('copy-to-clipboard'));assert.equal(await copy(),configured);
 await click(svg);await click(page.getByRole('button',{name:'Preview at 100%'}));
 assert.equal(await getRows(),configured);
 await click(page.getByRole('button',{name:'Fit SVG to preview'}));
 if(mobile)await click(entry);else{await key('Escape');assert.ok(await hasFocus(entry))}
 assert.equal(await committed(),raw);
 await page.reload();await entry.waitFor();assert.equal(await committed(),raw);
 await click(entry);await click(svg);
 assert.equal(await getRows(),configured);
 await wrap.selectOption('backticks');await charset.selectOption('extended');
 await page.waitForTimeout(200);
 if(width===320){
   await shot(label+'-longwrap');
   for(const [i,config] of [2,{factor:2,includeRoot:false}].entries()){
     const result=await page.evaluate(enlargeText,config);
     console.log('200% scale root',i,result.fontMismatchCount,result.rootFontSize,result.measurements.filter(r=>r.label==='SVG preview').map(r=>r.actual.fontSize));
     const scan=await page.evaluate(auditInterface,{root:'#export-panel',minTextPx:12,targetPx:24});
     console.log('enlargement audit',scan.findings.map(f=>f.type||f.kind||JSON.stringify(f).slice(0,120)));
     await writeFile('output/'+label+'-large-'+i+'.json',JSON.stringify({result,scan}));
     await shot(label+'-large-'+i);
     await download(page,context,()=>click(save),await getRows(),width,'double');
     await page.evaluate(restoreText);
   }
 }
 if(!mobile){
  const choices=await wrap.locator('option').evaluateAll(xs=>xs.map(x=>x.value));
  for(const set of ['extended','basic']){
   await charset.selectOption(set);
   for(const choice of choices){
    await wrap.selectOption(choice);
    const art=await getRows();await click(text);
    if(!await test('export-text').isVisible())await click(page.getByText('[preview]',{exact:true}));
    assert.equal(await test('export-text').textContent(),art);
    await click(test('copy-to-clipboard'));assert.equal(await copy(),art);
    await click(svg);
   }
  }
  console.log('verified',choices.length*2,'formats versus text and clipboard');
 }
 console.log('journey complete',width);
},[[320,480],[390,640],[1440,900]]);
