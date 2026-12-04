import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {resolve} from 'node:path';
import {mkdir,writeFile,readFile,stat} from 'node:fs/promises';
import net from 'node:net';
const base=resolve('.artifacts/world-class-v07'),out=resolve('docs/studies/squoosh/v07');
const startedAt=new Date().toISOString(),results=[],downloads=new Map();
const report={startedAt,baseline:'v06 refined application, after docs/studies/squoosh/refinement.patch',runtime:{node:process.version,platform:process.platform},results};
await mkdir(out,{recursive:true});
const channel=process.env.BROWSER_CHANNEL||'chrome';
const browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:channel==='chromium'?{}:{channel}),args:['--no-sandbox','--disable-dev-shm-usage']});
report.runtime.browser=browser.version();
async function serve(root,headers=true){
 const sock=net.createServer();sock.listen(0,'127.0.0.1');await once(sock,'listening');const port=sock.address().port;await new Promise(r=>sock.close(r));
 const args=['--listen','tcp://127.0.0.1:'+port,...(headers?['--config',base+'/squoosh/serve.json']:[]),root];
 const server=spawn(base+'/squoosh/node_modules/.bin/serve',args,{stdio:'ignore'}),url='http://127.0.0.1:'+port;
 for(let i=0;i<50;i++){try{if((await fetch(url)).ok)return{server,url}}catch{}await new Promise(r=>setTimeout(r,100))}
 server.kill();throw Error('Owned preview did not start');
}
async function snapshot(page){
 return page.locator('two-up').evaluate(el=>{
  const s=el.getBoundingClientRect(),axis=el.getAttribute('orientation')==='vertical'?'height':'width';
  const box=r=>({left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height});
  const [a,b]=[...el.querySelectorAll('canvas')],image=box(a.getBoundingClientRect());
  const parent=el.parentElement.parentElement,controls=parent.querySelector('[class*="_controls_"]'),back=parent.querySelector('button[class*="_back_"]');
  const panels=[...parent.querySelectorAll('[data-fit-panel]')];
  const actualControls=[...controls.children].map(e=>box(e.getBoundingClientRect()));
  const overlaps=(x,y)=>Math.min(x.right,y.right)-Math.max(x.left,y.left)>1&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>1;
  const chrome=[...actualControls,box(back.getBoundingClientRect()),...panels.map(p=>box(p.getBoundingClientRect()))];
  const fit=parent.querySelector('button[aria-label="Fit image"]'),handle=el.lastElementChild,thumb=handle.firstElementChild;
  return{orientation:el.getAttribute('orientation'),split:parseFloat(el.style.getPropertyValue('--split-point'))/s[axis],stage:box(s),image,rightImage:box(b.getBoundingClientRect()),imageNative:[a.width,a.height],scale:parseFloat(a.parentElement.style.getPropertyValue('--scale'))||1,contained:image.left>=s.left-1&&image.right<=s.right+1&&image.top>=s.top-1&&image.bottom<=s.bottom+1,overlaps:chrome.map((x,i)=>overlaps(image,x)?i:null).filter(x=>x!==null),controls:actualControls,controlRows:new Set(actualControls.map(x=>Math.round(x.top))).size,fit:box(fit.getBoundingClientRect()),fitLabel:fit.textContent,fitFont:getComputedStyle(fit).fontSize,feedback:parent.querySelector('[role="status"]')?.textContent||'',thumb:box(thumb.getBoundingClientRect()),dragTarget:box(handle.getBoundingClientRect()),handleValue:handle.getAttribute('aria-valuenow'),focus:document.activeElement===handle,pageOverflow:Math.max(0,document.documentElement.scrollWidth-innerWidth)}
 });
}
async function load(page,url,fixture){
 await page.goto(url,{waitUntil:'domcontentloaded'});
 if(fixture==='photo')await page.getByRole('button',{name:/Large photo/}).click();
 else await page.locator('input[type=file]').first().setInputFiles(resolve('docs/studies/squoosh/specimen.png'));
 await page.locator('two-up canvas').first().waitFor({state:'visible',timeout:45000});
 await page.waitForFunction(()=>[...document.querySelectorAll('a[download]')].filter(e=>e.href.startsWith('blob:')).length>=2,null,{timeout:60000});
 await page.waitForTimeout(600);const dismiss=page.locator('snack-bar button').first();if(await dismiss.isVisible())await dismiss.click();await page.waitForTimeout(180);
}
async function shot(page,arm,fixture,device,state){const ext=fixture==='photo'?'jpg':'png',path=out+'/'+arm+'-'+fixture+'-'+device+'-'+state+'.'+ext;await page.screenshot({path,...(ext==='jpg'?{quality:90}:{})});return path}
async function fit(page){await page.getByRole('button',{name:'Fit image',exact:true}).click();await page.waitForFunction(()=>[...document.querySelectorAll('multi-panel > *')].every(e=>!e.style.transition),null,{timeout:3000});await page.waitForTimeout(120);return snapshot(page)}
function whole(s,message){assert(s.contained&&!s.overlaps.length,message+' '+JSON.stringify({image:s.image,overlaps:s.overlaps}));assert.equal(s.pageOverflow,0);assert(Math.abs(s.image.left-s.rightImage.left)<1&&Math.abs(s.image.top-s.rightImage.top)<1&&Math.abs(s.image.width-s.rightImage.width)<1,'Shared preview transform')}
async function download(page){
 const link=page.locator('a[download]').last(),pending=page.waitForEvent('download',{timeout:15000});await link.click();const file=await pending,path=await file.path(),data=await readFile(path);
 return{filename:file.suggestedFilename(),bytes:(await stat(path)).size,data};
}
async function openSettings(page,phone){
 if(!phone)return;
 const panel=page.locator('multi-panel > :nth-child(3)').last();if(await panel.getAttribute('content-expanded')===null){await panel.click();await page.waitForTimeout(450)}
}
async function webp(page,phone){
 await openSettings(page,phone);
 const link=page.locator('a[download]').last(),previous=await link.getAttribute('href');
 const encoder=page.locator('select').filter({has:page.locator('option').filter({hasText:/^WebP$/})}).last();
 await encoder.selectOption({label:'WebP'});
 await page.waitForFunction(old=>{const e=[...document.querySelectorAll('a[download]')].at(-1);return e&&e.href.startsWith('blob:')&&e.href!==old},previous,{timeout:90000});
 await page.waitForTimeout(160);
}
async function dragImage(page,ctx,phone,zoomed){
 const x=Math.max(24,zoomed.image.left+50),y=phone?Math.max(zoomed.controls.at(-1).bottom+24,zoomed.image.top+40):Math.max(25,zoomed.image.top+60);
 if(phone){const c=await ctx.newCDPSession(page);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=4;i++)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+i*8,y:y+i*3}]});await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach()}
 else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+32,y+12,{steps:5});await page.mouse.up()}
}
const viewports=[['desktop',{width:1440,height:900}],['phone',{width:390,height:844}],['short',{width:320,height:568}]];
try{
 for(const[arm,root]of[['before',base+'/before-v06'],['refined',base+'/squoosh/build']]){
  const{server,url}=await serve(root);
  try{
   for(const[device,viewport]of viewports){
    for(const fixture of ['specimen','photo']){
     const phone=device!=='desktop',ctx=await browser.newContext({viewport,reducedMotion:'reduce',acceptDownloads:true,...(phone?{isMobile:true,hasTouch:true,deviceScaleFactor:1}:{})}),page=await ctx.newPage(),errors=[];
     page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url().startsWith(url)||r.request().url().startsWith('blob:')?r.continue():r.abort());
     const item={arm,device,fixture,viewport,errors,checks:[]};results.push(item);
     try{
      await load(page,url,fixture);item.initial=await snapshot(page);await shot(page,arm,fixture,device,'initial');
      item.fitted=await fit(page);await shot(page,arm,fixture,device,'fit');
      const knownFailure=arm==='before'&&fixture==='photo'&&phone;
      item.knownV06PhotoFitFailure=knownFailure;
      if(knownFailure){assert.equal(item.fitted.contained,false,'Reproduce original large-photo phone defect');item.checks.push('Known v06 photo failure reproduced')}
      else{whole(item.fitted,'Fit must expose whole image');item.checks.push('Whole image framed')}
      assert.equal(item.fitted.controlRows,phone?2:1,'No extra toolbar row');
      if(arm==='refined'){
       await page.getByRole('button',{name:'Fit image',exact:true}).focus();await page.keyboard.press('Enter');await page.waitForTimeout(100);whole(await snapshot(page),'Keyboard Fit');item.checks.push('Keyboard Fit');
       assert.equal(item.fitted.fitLabel,'Fitted');assert.ok(item.fitted.feedback.startsWith('Image fitted at '));assert.equal(item.fitted.fitFont,'14.4px');item.checks.push('Inline Fit confirmation');
       if(phone){assert(item.fitted.fit.width>=44&&item.fitted.fit.height>=44);assert.equal(item.fitted.thumb.width,36);assert.equal(item.fitted.dragTarget.height,44);item.checks.push('44px Fit and drag targets')}
       await page.getByRole('button',{name:'Zoom in',exact:true}).click();await page.waitForTimeout(60);
       const zoomed=await snapshot(page);assert(zoomed.scale>item.fitted.scale);assert.equal(zoomed.fitLabel,'Fit');
       await dragImage(page,ctx,phone,zoomed);const panned=await snapshot(page);assert(Math.abs(panned.image.left-zoomed.image.left)>10,'Image pan remains functional');
       item.pan={before:zoomed.image,after:panned.image};const refit=await fit(page);whole(refit,'Refit after pan');
       assert(Math.abs(refit.image.left-item.fitted.image.left)<1&&Math.abs(refit.image.top-item.fitted.image.top)<1,'Refit preserves intended framing');item.checks.push('Zoom, pan and deterministic refit');
       const previousSplit=refit.split;
       await page.getByRole('button',{name:/^Zoom \d+ percent, edit zoom$/}).press('Enter');
       const zoomInput=page.getByRole('spinbutton',{name:'Zoom percentage'});await zoomInput.fill('40');await zoomInput.press('Tab');
       const numeric=await snapshot(page);assert(Math.abs(numeric.scale-.4)<.002);assert(Math.abs(numeric.split-previousSplit)<.002);whole(await fit(page),'Fit after numeric zoom');item.checks.push('Precise numeric zoom preserves divider');
       if(phone){
        const disclosure=page.locator('[data-panel-toggle]').last();
        assert.equal(await disclosure.getAttribute('aria-expanded'),'false');
        await disclosure.focus();await disclosure.press('Enter');
        assert.equal(await disclosure.getAttribute('aria-expanded'),'true');
        assert.equal(await page.locator('multi-panel > :nth-child(4)').getAttribute('inert'),null);
        await disclosure.press('Space');
        assert.equal(await disclosure.getAttribute('aria-expanded'),'false');
        assert.notEqual(await page.locator('multi-panel > :nth-child(4)').getAttribute('inert'),null);
        await page.keyboard.press('Tab');
        assert.equal(await page.evaluate(()=>document.activeElement.closest('[inert]')!==null),false);
        item.checks.push('Native settings disclosure, Enter/Space and collapsed focus exclusion');
        await openSettings(page,true);const expanded=await snapshot(page);const expandedFit=await fit(page);whole(expandedFit,'Fit after settings');
        if(expanded.overlaps.length)assert.equal(await page.locator('multi-panel > :nth-child(3)').last().getAttribute('content-expanded'),null);
        item.afterSettings=expandedFit;await shot(page,arm,fixture,device,'settings-fit');item.checks.push('Fit after expanded settings');
       }
      }
      await page.keyboard.press('2');await page.waitForTimeout(80);item.centered=await snapshot(page);
      await page.setViewportSize(device==='desktop'?{width:1100,height:900}:{width:viewport.width,height:viewport.height-70});await page.waitForTimeout(160);
      item.resized=await snapshot(page);assert(Math.abs(item.resized.split-.5)<.002,'Divider ratio survives resize');item.checks.push('50% divider retained on resize');
      if(arm==='refined'){
       whole(await fit(page),'Fit after viewport resize');
       const slider=page.getByRole('slider',{name:'Comparison divider'});await slider.focus();
       for(const[key,value]of[['ArrowRight','51'],['Shift+ArrowLeft','41'],['Home','0'],['End','100'],['2','50']]){await slider.press(key);const s=await snapshot(page);assert.equal(s.handleValue,value);assert(s.focus)}
       await shot(page,arm,fixture,device,'keyboard');
       const bounds=await slider.locator('div').first().boundingBox(),x=bounds.x+bounds.width/2,y=bounds.y+bounds.height/2;
       if(phone){const c=await ctx.newCDPSession(page);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=5;i++)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+i*12}]});await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach()}
       else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+100,y,{steps:5});await page.mouse.up()}
       assert((await snapshot(page)).split>.55,'Pointer or touch comparison divider');await page.keyboard.press('2');item.checks.push('Keyboard and touch/pointer divider');
       await page.setViewportSize(viewport);await page.waitForTimeout(100);whole(await fit(page),'Fit after restoring viewport');
      }
      item.downloads=[];
      const jpeg=await download(page);assert(jpeg.bytes>0&&/\.jpe?g$/i.test(jpeg.filename));const jpegKey=fixture+'/'+device+'/mozjpeg';
      if(arm==='before')downloads.set(jpegKey,jpeg.data);
      const jpegEqual=arm==='refined'?jpeg.data.equals(downloads.get(jpegKey)):null;if(arm==='refined')assert(jpegEqual,'MozJPEG bytes match v06');
      item.downloads.push({codec:'MozJPEG',filename:jpeg.filename,bytes:jpeg.bytes,identicalToV06:jpegEqual});
      await webp(page,phone);
      const afterWebp=await fit(page);if(arm==='refined')whole(afterWebp,'Fit after codec settings');
      const encoded=await download(page);assert(encoded.bytes>0&&/\.webp$/i.test(encoded.filename));const webpKey=fixture+'/'+device+'/webp';
      if(arm==='before')downloads.set(webpKey,encoded.data);
      const webpEqual=arm==='refined'?encoded.data.equals(downloads.get(webpKey)):null;if(arm==='refined')assert(webpEqual,'WebP bytes match v06');
      item.downloads.push({codec:'WebP',filename:encoded.filename,bytes:encoded.bytes,identicalToV06:webpEqual});item.checks.push('MozJPEG and WebP actual downloads');
      if(arm==='refined'){
       await page.getByRole('button',{name:'Rotate',exact:true}).click();
       const original=fixture==='photo'?[3872,2592]:[1000,720];
       await page.waitForFunction(([w,h])=>{const c=document.querySelector('two-up canvas');return c&&c.width===h&&c.height===w},original,{timeout:30000});
       item.portraitFit=await fit(page);whole(item.portraitFit,'Rotated portrait fit');await shot(page,arm,fixture,device,'portrait');item.checks.push('Rotation and portrait fit');
      }
      assert.deepEqual(errors,[]);item.passed=true;console.log(JSON.stringify({arm,device,fixture,passed:true,fit:item.fitted.image,fitTarget:item.fitted.fit,rows:item.fitted.controlRows,downloads:item.downloads}));
     }catch(e){item.passed=false;item.error=e.stack;throw e}finally{await ctx.close()}
    }
   }
  }finally{server.kill()}
 }
 assert.equal(results.length,12);assert(results.every(r=>r.passed));
 const{server,url}=await serve(base+'/squoosh/build',false);
 try{
  const ctx=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true}),page=await ctx.newPage();
  await page.route('**/*',r=>r.request().url().startsWith(url)||r.request().url().startsWith('blob:')?r.continue():r.abort());
  await load(page,url,'photo');whole(await fit(page),'Headerless static host photo fit');
  const isolated=await page.evaluate(()=>crossOriginIsolated),jpeg=await download(page);await webp(page,false);const encoded=await download(page);
  const jpegEqual=jpeg.data.equals(downloads.get('photo/desktop/mozjpeg')),webpEqual=encoded.data.equals(downloads.get('photo/desktop/webp'));
  assert(jpegEqual&&webpEqual);report.headerlessHosting={crossOriginIsolated:isolated,photoFit:true,mozjpegBytes:jpeg.bytes,webpBytes:encoded.bytes,identicalToV06:jpegEqual&&webpEqual};await ctx.close();
 }finally{server.kill()}
 report.completedAt=new Date().toISOString();report.elapsedSeconds=(Date.parse(report.completedAt)-Date.parse(startedAt))/1000;
}catch(e){report.error=e.stack;report.completedAt=new Date().toISOString();report.elapsedSeconds=(Date.parse(report.completedAt)-Date.parse(startedAt))/1000;process.exitCode=1}
finally{await browser.close();await writeFile(out+'/results.json',JSON.stringify(report,null,2)+'\n');console.log('RESULT',JSON.stringify({cases:results.length,passed:results.filter(r=>r.passed).length,error:report.error,headerlessHosting:report.headerlessHosting,elapsedSeconds:report.elapsedSeconds}))}
