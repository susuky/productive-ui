import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {resolve} from 'node:path';
import {mkdir, writeFile, stat, readFile} from 'node:fs/promises';
import net from 'node:net';
const base=resolve('.artifacts/world-class-v06');
const roots=[['baseline',base+'/baseline'],['refined',base+'/squoosh/build']];
const out=base+'/evidence';await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true,args:['--disable-dev-shm-usage']});
const results=[];
const baselineDownloads=new Map();
async function serve(root){
 const sock=net.createServer();sock.listen(0,'127.0.0.1');await once(sock,'listening');const port=sock.address().port;await new Promise(r=>sock.close(r));
 const server=spawn(base+'/squoosh/node_modules/.bin/serve',['--listen','tcp://127.0.0.1:'+port,'--config',base+'/squoosh/serve.json',root],{stdio:'ignore'});
 const url='http://127.0.0.1:'+port;
 for(let i=0;i<40;i++){try{if((await fetch(url)).ok)return {server,url};}catch{}await new Promise(r=>setTimeout(r,100));}
 server.kill();throw new Error('Server did not start');
}
async function snapshot(page){
 return await page.locator('two-up').evaluate(el=>{
  const s=el.getBoundingClientRect(),a=el.getAttribute('orientation')==='vertical'?'height':'width';
  const box=x=>({left:x.left,top:x.top,right:x.right,bottom:x.bottom,width:x.width,height:x.height});
  const [c,d]=[...el.querySelectorAll('canvas')]; const pane=c.getBoundingClientRect();
  const controls=el.parentElement.parentElement.querySelector('[class*="_controls_"]');
  const back=el.parentElement.parentElement.querySelector('button[class*="_back_"]');
  const panels=[...el.parentElement.parentElement.querySelectorAll('[class*="_options-1_"],[class*="_options-2_"],[class*="_options_"]')].filter(p=>p.parentElement===controls.parentElement);
  const children=[...controls.children]; const actualControls=children.map(e=>box(e.getBoundingClientRect()));
  const b=box(pane);
  const overlaps=(one,two)=>Math.min(one.right,two.right)-Math.max(one.left,two.left)>1&&Math.min(one.bottom,two.bottom)-Math.max(one.top,two.top)>1;
  const chrome=[...actualControls,box(back.getBoundingClientRect()),...panels.map(p=>box(p.getBoundingClientRect()))];
  const contained=b.left>=s.left-1&&b.right<=s.right+1&&b.top>=s.top-1&&b.bottom<=s.bottom+1;
  return {orientation:el.getAttribute('orientation'),split:parseFloat(el.style.getPropertyValue('--split-point'))/s[a],stage:box(s),image:b,rightImage:box(d.getBoundingClientRect()),imageNative:[c.width,c.height],scale:parseFloat(c.parentElement.style.getPropertyValue('--scale'))||1,contained,overlaps:chrome.map((v,i)=>overlaps(b,v)?i:null).filter(v=>v!==null),controls:actualControls,controlRows:new Set(actualControls.map(x=>Math.round(x.top))).size,handleRole:el.lastElementChild.getAttribute('role'),handleValue:el.lastElementChild.getAttribute('aria-valuenow'),focus:document.activeElement===el.lastElementChild};
 });
}
async function dismiss(page){const b=page.locator('snack-bar button').first();try{await b.waitFor({state:'visible',timeout:2500});await b.click();await b.waitFor({state:'hidden',timeout:2500});}catch(e){if(await b.isVisible())throw e;}await page.waitForTimeout(200)}
async function load(page,url){await page.goto(url,{waitUntil:'domcontentloaded'});await page.locator('input[type=file]').first().setInputFiles(resolve('docs/studies/squoosh/specimen.png'));await page.locator('two-up canvas').first().waitFor({state:'visible',timeout:30000});await page.waitForFunction(()=>Array.from(document.querySelectorAll('a[download]')).filter(e=>e.href.startsWith('blob:')).length>=2,{timeout:30000});await page.waitForTimeout(600);await dismiss(page)}
const viewports=[['desktop',{width:1440,height:900}],['phone',{width:390,height:844}],['short',{width:320,height:568}]];
try{
 for(const [arm,root] of roots){
  const {server,url}=await serve(root);
  try {
   for(const [device,viewport] of viewports){
    const phone=device!=='desktop';const ctx=await browser.newContext({viewport,reducedMotion:'reduce',acceptDownloads:true,...(phone?{isMobile:true,hasTouch:true,deviceScaleFactor:1}:{})});
    const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url().startsWith(url)||r.request().url().startsWith('blob:')?r.continue():r.abort());
    try{
     await load(page,url);
     assert.equal(await page.evaluate(()=>document.characterSet),'UTF-8');
     const initial=await snapshot(page);
     await page.screenshot({path:out+'/'+arm+'-'+device+'-initial.png'});
     const actions=[];
     if(arm==='baseline'){
      // Existing visible minus button is the first button in the zoom group.
      const minus=page.locator('[class*="_controls_"] > div:first-child > button').first();
      for(let i=0;i<15;i++){let p=await snapshot(page);if(p.contained&&!p.overlaps.length)break;await minus.click();actions.push('Zoom out');await page.waitForTimeout(80);}
     }else{
      await page.getByRole('button',{name:'Fit image',exact:true}).click();actions.push('Fit image');await page.waitForTimeout(120);
     }
     const fitted=await snapshot(page);
     assert(fitted.contained&&fitted.overlaps.length===0,'Entire image must be visible');
     assert.equal(actions.length,arm==='refined'?1:({desktop:1,phone:5,short:6}[device]));
     if(arm==='refined')assert.equal(fitted.controlRows,results.find(r=>r.arm==='baseline'&&r.device===device).fitted.controlRows);
     await page.screenshot({path:out+'/'+arm+'-'+device+'-fit.png'});
     if(arm==='refined'){
      assert(fitted.contained&&fitted.overlaps.length===0,'Fit image unobstructed: '+JSON.stringify(fitted));
      assert(fitted.controlRows===initial.controlRows,'new row on '+device);
      const same=(a,b)=>Math.abs(a-b)<1;
      assert(same(fitted.image.left,fitted.rightImage.left)&&same(fitted.image.top,fitted.rightImage.top)&&same(fitted.image.width,fitted.rightImage.width),'Both images share same transform');
      // Zoom in and pan; Fit restores the same full-image framing.
      await page.getByRole('button',{name:'Zoom in',exact:true}).click();
      const zoomed=await snapshot(page);assert(zoomed.scale>fitted.scale);
      if(!phone){
        const x=Math.max(25,zoomed.image.left+70),y=Math.max(25,zoomed.image.top+70);
        await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+36,y+18,{steps:5});await page.mouse.up();
        const panned=await snapshot(page);assert(Math.abs(panned.image.left-zoomed.image.left)>10,'Image panning stays functional');
      }
      await page.getByRole('button',{name:'Fit image',exact:true}).click();const refit=await snapshot(page);
      assert(same(refit.image.left,fitted.image.left)&&same(refit.image.top,fitted.image.top),'refit is deterministic');
      if(device==='short'){
        const panel=page.locator('multi-panel > [aria-controls]').last();
        await panel.click();await page.waitForTimeout(500);
        const expanded=await snapshot(page);
        await page.getByRole('button',{name:'Fit image',exact:true}).click();await page.waitForTimeout(400);
        const expandedFit=await snapshot(page);
        assert(expanded.overlaps.length>0,'Fixture must have an obscured image with settings open');
        assert(expandedFit.contained&&!expandedFit.overlaps.length,'Fit with expanded settings: '+JSON.stringify(expandedFit));
        assert(await panel.getAttribute('content-expanded')===null,'Settings close when they obstruct fit');
        await page.screenshot({path:out+'/'+arm+'-'+device+'-expanded-fit.png'});
        if(await panel.getAttribute('content-expanded')!==null)await panel.click();await page.waitForTimeout(500);
        await page.getByRole('button',{name:'Fit image',exact:true}).click();
      }
      const previousSplit=(await snapshot(page)).split;
      await page.getByRole('button',{name:/^Zoom \d+ percent, edit zoom$/}).press('Enter');
      const zoomInput=page.getByRole('spinbutton',{name:'Zoom percentage'});
      await zoomInput.fill('40');await zoomInput.press('Tab');
      assert(Math.abs((await snapshot(page)).scale-.4)<.002,'Numeric zoom still works');
      assert(Math.abs((await snapshot(page)).split-previousSplit)<.002,'Typing zoom does not change comparison split');
      await page.getByRole('button',{name:'Fit image',exact:true}).click();
     }
     // Original keyboard shortcut centers, then change the actual viewport dimensions.
     await page.keyboard.press('2');await page.waitForTimeout(80);const centered=await snapshot(page);
     await page.setViewportSize(device==='desktop'?{width:1100,height:900}:{width:viewport.width,height:viewport.height-70});await page.waitForTimeout(200);const resized=await snapshot(page);
     await page.screenshot({path:out+'/'+arm+'-'+device+'-resized.png'});
     assert(Math.abs(centered.split-.5)<.002,'Center before resize');
     assert(Math.abs(resized.split-(arm==='baseline'?.25:.5))<.002,'Expected comparison position after resize');
     if(arm==='refined'){
      assert(Math.abs(resized.split-.5)<.002,'center retained');
      const slider=page.getByRole('slider',{name:'Comparison divider'});
      await slider.focus();await slider.press('ArrowRight');let s=await snapshot(page);assert(s.handleValue==='51'&&s.focus);
      await slider.press('Shift+ArrowLeft');s=await snapshot(page);assert(s.handleValue==='41');
      await slider.press('Home');s=await snapshot(page);assert(s.handleValue==='0'&&s.focus);
      await slider.press('End');s=await snapshot(page);assert(s.handleValue==='100'&&s.focus);
      await slider.press('2');s=await snapshot(page);assert(s.handleValue==='50');
      await page.screenshot({path:out+'/'+arm+'-'+device+'-keyboard.png'});
      // The original pointer interaction remains operational.
      const handle=await slider.locator('div').first().boundingBox();const x=handle.x+handle.width/2,y=handle.y+handle.height/2;
      if(!phone){await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+100,y,{steps:5});await page.mouse.up();s=await snapshot(page);assert(s.split>.55);}
      else {const client=await ctx.newCDPSession(page);await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let step=1;step<=5;step++)await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+step*12}]});await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});s=await snapshot(page);assert(s.split>.55,'touch divider move: '+JSON.stringify(s));await client.detach();}
      await page.keyboard.press('2');await page.waitForTimeout(80);
      // Refitting after viewport change still exposes the whole image.
      await page.getByRole('button',{name:'Fit image',exact:true}).click();const newFit=await snapshot(page);assert(newFit.contained&&!newFit.overlaps.length,'refit after resize');
     }
     // Actual download, browser's filename and file bytes.
     const link=page.locator('a[download]').filter({has:page.locator('svg')}).last();
     const download=page.waitForEvent('download',{timeout:10000});await link.click();const file=await download;
     const bytes=(await stat(await file.path())).size;assert(bytes>0&&/\.jpe?g$/i.test(file.suggestedFilename()),'JPEG download');
     const downloaded=await readFile(await file.path());
     let identicalDownload=null,portraitFit=null;
     if(arm==='baseline')baselineDownloads.set(device,downloaded);
     else {
       identicalDownload=downloaded.equals(baselineDownloads.get(device));assert(identicalDownload,'Same unchanged compression output');
       await page.getByRole('button',{name:'Rotate',exact:true}).click();
       await page.waitForFunction(()=>{const c=document.querySelector('two-up canvas');return c&&c.width===720&&c.height===1000;},null,{timeout:15000});
       await page.getByRole('button',{name:'Fit image',exact:true}).click();
       await page.waitForTimeout(250);portraitFit=await snapshot(page);
       assert(portraitFit.contained&&!portraitFit.overlaps.length,'Portrait fit: '+JSON.stringify(portraitFit));
       await page.screenshot({path:out+'/'+arm+'-'+device+'-portrait.png'});
     }
     assert.deepEqual(errors,[],'browser errors');
     results.push({arm,device,initial,actions,fitted,centered,resized,download:{filename:file.suggestedFilename(),bytes,identicalToBaseline:identicalDownload},portraitFit,errors});
     console.log(JSON.stringify({arm,device,actions:actions.length,initialScale:initial.scale,fittedScale:fitted.scale,contained:fitted.contained,overlaps:fitted.overlaps,controlRows:fitted.controlRows,centerAfterResize:resized.split,bytes}));
    } finally {await ctx.close()}
   }
  } finally {server.kill()}
 }
 assert.equal(results.length,6);
} finally {await browser.close();await writeFile(out+'/results.json',JSON.stringify({browser:browser.version(),results},null,2)+'\n')}
