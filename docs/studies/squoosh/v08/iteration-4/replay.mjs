import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs/promises';
const url='http://127.0.0.1:5914';
const out=resolve('docs/studies/squoosh/v08/iteration-4');
await mkdir(out+'/downloads',{recursive:true});
const build=path.resolve('.artifacts/v08/squoosh-options/build');
const port=5914;
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.woff':'font/woff','.woff2':'font/woff2'};
const server = http.createServer(async (req, res) => {
  try {
    const requestPath = new URL(req.url, 'http://localhost').pathname;
    const f = path.join(build, requestPath === '/' || requestPath === '/editor' ? 'index.html' : requestPath);
    const data = await fs.readFile(f);
    res.writeHead(200, {'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cache-Control':'no-cache', 'Cross-Origin-Embedder-Policy':'require-corp', 'Cross-Origin-Opener-Policy':'same-origin'});
    res.end(data);
  } catch { res.writeHead(404); res.end('Not found'); }
});
await new Promise(resolve => server.listen(port, '127.0.0.1', resolve));
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const report={startedAt:new Date().toISOString(),url,cases:[]};
const rounded=n=>Math.round(n*100)/100;
async function geometry(page){
 return page.locator('two-up').evaluate(el=>{
  const rect=x=>{const r=x.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height}};
  const stage=rect(el),image=rect(el.querySelector('canvas')),right=rect(el.querySelectorAll('canvas')[1]),slider=el.querySelector('[role=slider]'),thumb=rect(slider.firstElementChild),hit=document.elementFromPoint(thumb.left+thumb.width/2,thumb.top+thumb.height/2);
  return {stage,image,right,scale:image.width/parseFloat(el.querySelector('canvas').style.width),fit:document.querySelector('[aria-label="Fit image"]').getAttribute('aria-pressed'),divider:Number(slider.getAttribute('aria-valuenow')),dividerThumb:thumb,dividerReachable:!!hit&&slider.contains(hit),overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth)};
 });
}
function whole(g,label){
 assert(g.image.left>=g.stage.left-1&&g.image.top>=g.stage.top-1&&g.image.right<=g.stage.right+1&&g.image.bottom<=g.stage.bottom+1,label);
 assert.equal(g.overflow,0,'No horizontal page overflow');
 assert(Math.abs(g.image.left-g.right.left)<1&&Math.abs(g.image.top-g.right.top)<1,'Compared images share their transform');
}
async function load(page){
 await page.goto(url,{waitUntil:'domcontentloaded'});
 await page.getByRole('button',{name:/Large photo/}).click();
 await page.locator('two-up canvas').first().waitFor({state:'visible',timeout:60000});
 await page.waitForFunction(()=>[...document.querySelectorAll('a[download]')].filter(e=>e.href.startsWith('blob:')).length===2,null,{timeout:90000});
 const dismiss=page.locator('snack-bar button').first();if(await dismiss.isVisible())await dismiss.click();
}
async function settle(page,old){
 await page.waitForFunction(old=>{const a=[...document.querySelectorAll('a[download]')].at(-1);return a&&a.href.startsWith('blob:')&&a.href!==old},old,{timeout:90000});
}
async function change(page,action){
 const old=await page.locator('a[download]').last().getAttribute('href');await action();await settle(page,old);
}
async function settings(page,phone,open=true){
 if(!phone)return;
 const toggle=page.locator('[data-panel-toggle]').last();
 if((await toggle.getAttribute('aria-expanded')==='true')!==open){await toggle.click();await page.waitForTimeout(400)}
}
async function fit(page){
 await page.getByRole('button',{name:'Fit image',exact:true}).click();await page.waitForTimeout(450);const g=await geometry(page);whole(g,'Fit contains image');return g;
}
async function shot(page,device,state){await page.screenshot({path:out+'/replay-'+device+'-'+state+'.jpg',quality:90})}
async function saveDownload(page,device,label){
 const pending=page.waitForEvent('download');
 await page.locator('a[download]').last().click();
 const file=await pending,path=out+'/downloads/'+device+'-'+label+'-'+file.suggestedFilename();await file.saveAs(path);
 const bytes=await readFile(path);
 const decoded=await page.evaluate(async b64=>{
  const raw=atob(b64),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  const image=await createImageBitmap(new Blob([bytes]));return {width:image.width,height:image.height};
 },bytes.toString('base64'));
 return {filename:file.suggestedFilename(),path:path.slice(out.length+1),bytes:bytes.length,...decoded};
}
async function toggle(input,value){
 if(await input.isChecked()!==value)await input.locator('xpath=ancestor::label').click();
 assert.equal(await input.isChecked(),value);
}
async function touchMove(page,ctx,x,y,dx,dy){
 const c=await ctx.newCDPSession(page);
 try{await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=5;i++)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/5,y:y+dy*i/5}]});await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}finally{await c.detach()}
}
try {
for(const[device,viewport]of[['phone',{width:390,height:640}],['short',{width:320,height:568}],['desktop',{width:1440,height:900}]]){
 const phone=device!=='desktop',ctx=await browser.newContext({viewport,isMobile:phone,hasTouch:phone,acceptDownloads:true,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'}),page=await ctx.newPage();
 const item={device,viewport,checks:[],downloads:[],errors:[]};report.cases.push(item);
 page.on('pageerror',e=>item.errors.push(e.message));page.setDefaultTimeout(10000);
 try{
  await load(page);await page.waitForTimeout(500);item.initial=await geometry(page);whole(item.initial,'New image starts fitted');assert.equal(item.initial.fit,'true');item.checks.push('The first loaded photograph is completely fitted without a Fit action');await settings(page,phone);
  item.controlNames=['Fit image','Zoom out','Zoom in','Rotate image clockwise','Pixelated preview','Light background'];
  for(const name of item.controlNames)assert.equal(await page.getByRole('button',{name,exact:true}).count(),1);
  assert.equal(await page.getByRole('group',{name:'Zoom',exact:true}).count(),1);
  assert.equal(await page.getByRole('group',{name:'Image view',exact:true}).count(),1);
  for(const name of ['Pixelated preview','Light background']){const button=page.getByRole('button',{name,exact:true});await button.press('Enter');assert.equal(await button.getAttribute('aria-pressed'),'true');await button.press('Enter');assert.equal(await button.getAttribute('aria-pressed'),'false');}
  await page.getByRole('button',{name:'Rotate image clockwise',exact:true}).focus();
  item.keyboardFocus=await page.evaluate(()=>({name:document.activeElement.getAttribute('aria-label'),outline:getComputedStyle(document.activeElement).outline,shadow:getComputedStyle(document.activeElement).boxShadow}));
  await shot(page,device,'focus');item.checks.push('Named zoom/view groups and controls, native keyboard toggles, visible focus');
  const panel=phone?page.locator('multi-panel > :nth-child(4)'):page.locator('[data-fit-panel]').last();
  const format=panel.locator('select').filter({has:page.locator('option').filter({hasText:/^WebP$/})}).first();
  await change(page,()=>panel.locator('input[name="quality"]').fill('55'));
  item.openSettings=await geometry(page);whole(item.openSettings,'Fit remains visible during quality change');
  if(phone)assert(item.openSettings.dividerReachable,'Comparison thumb reachable while settings are open');
  item.downloads.push(await saveDownload(page,device,'quality55'));
  assert.deepEqual([item.downloads[0].width,item.downloads[0].height],[3872,2592]);
  await change(page,()=>format.selectOption({label:'WebP'}));
  await change(page,()=>panel.locator('input[name="quality"]').fill('65'));
  item.downloads.push(await saveDownload(page,device,'quality65'));
  assert(item.downloads[1].filename.endsWith('.webp'));
  item.checks.push('Visible format and quality controls produce actual 3872×2592 JPEG and WebP downloads');
  const quality=panel.locator('input[name="quality"]');
  const q=Number(await quality.inputValue()),qstep=Number(await quality.getAttribute('step')||1);await change(page,async()=>{await quality.focus();await quality.press('ArrowRight')});
  assert.equal(Number(await quality.inputValue()),q+qstep);
  if(phone){
   const box=await quality.boundingBox();await change(page,()=>page.touchscreen.tap(box.x+box.width*.4,box.y+box.height/2));
   assert.notEqual(Number(await quality.inputValue()),q+qstep);
  }
  item.checks.push('Keyboard quality change and phone touch quality change');
  await page.keyboard.press('2');await page.waitForTimeout(80);
  const slider=page.getByRole('slider',{name:'Comparison divider'});
  await slider.focus();await slider.press('ArrowRight');assert.equal(await slider.getAttribute('aria-valuenow'),'51');await slider.press('Shift+ArrowLeft');assert.equal(await slider.getAttribute('aria-valuenow'),'41');await slider.press('2');
  if(phone){
   const g=await geometry(page),b=g.dividerThumb;assert(g.dividerReachable);
   await touchMove(page,ctx,b.left+b.width/2,b.top+b.height/2,0,20);
   assert(Number(await slider.getAttribute('aria-valuenow'))>55);
  }else{
   const b=await slider.locator('div').first().boundingBox();await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2+50,b.y+b.height/2,{steps:5});await page.mouse.up();assert(Number(await slider.getAttribute('aria-valuenow'))>50);
  }
  await slider.press('2');item.checks.push('Keyboard and touch/pointer comparison while settings remain open');
  {
   const edit=panel.getByRole('button',{name:/^Edit image/});await edit.focus();await edit.press('Enter');assert.equal(await edit.getAttribute('aria-expanded'),'true');assert(await edit.evaluate(e=>e===document.activeElement));
   await edit.press('Space');assert.equal(await edit.getAttribute('aria-expanded'),'false');assert(await edit.evaluate(e=>e===document.activeElement));
   const id=await edit.getAttribute('aria-controls');assert(await page.locator('#'+id).evaluate(e=>e.hidden));await page.keyboard.press('Tab');assert.equal(await page.evaluate(id=>document.getElementById(id).contains(document.activeElement),id),false);
   if(phone)await edit.tap();else await edit.click();assert.equal(await edit.getAttribute('aria-expanded'),'true');const b=await edit.boundingBox();assert(b.height>=44&&b.width>=44);
   item.checks.push('Edit disclosure supports Enter, Space and touch, retains focus, excludes collapsed fields from Tab');
  }
  console.log(device,'resize fields');
  await toggle(panel.getByRole('checkbox',{name:'Resize',exact:true}),true);await page.waitForTimeout(350);
  await panel.locator('select').filter({has:page.locator('option[value="0.25"]')}).selectOption('0.25');
  await page.waitForFunction(()=>document.querySelectorAll('two-up canvas')[1].width===968,null,{timeout:60000});
  await panel.locator('select[name=resizeMethod]').selectOption('mitchell');
  await toggle(panel.getByRole('checkbox',{name:'Maintain aspect ratio',exact:true}),false);
  await panel.locator('input[name=width]').fill('480');
  await change(page,()=>panel.locator('input[name=height]').fill('320'));
  await page.waitForTimeout(350);
  await change(page,()=>panel.locator('select[name=fitMethod]').selectOption('contain'));
  await change(page,()=>toggle(panel.getByRole('checkbox',{name:'Premultiply alpha channel',exact:true}),false));
  await change(page,()=>toggle(panel.getByRole('checkbox',{name:'Linear RGB',exact:true}),false));
  if(phone){
   const edit=panel.getByRole('button',{name:/^Edit image/});await edit.click();assert.equal(await edit.getAttribute('aria-expanded'),'false');await edit.click();
   assert.equal(await panel.getByRole('checkbox',{name:'Maintain aspect ratio',exact:true}).isChecked(),false);
   assert.equal(await panel.locator('input[name=width]').inputValue(),'480');assert.equal(await panel.locator('input[name=height]').inputValue(),'320');
  }
  item.checks.push('Resize method, preset, width, height, aspect toggle, fit method, premultiply and linear RGB work; disclosure retains aspect state');
  console.log(device,'palette fields');
  await toggle(panel.getByRole('checkbox',{name:'Reduce palette',exact:true}),true);await page.waitForTimeout(350);
  await panel.locator('input[name="maxNumColors"]').fill('64');
  await change(page,()=>panel.locator('input[name="dither"]').fill('0.25'));
  assert.equal(await panel.locator('input[name="maxNumColors"]').inputValue(),'64');
  assert.equal(await panel.locator('input[name="dither"]').inputValue(),'0.25');
  item.edited=await geometry(page);whole(item.edited,'Fit remains visible while editing size and palette');if(phone)assert(item.edited.stage.height>=160&&item.edited.dividerReachable);
  if(phone){const b=await panel.getByRole('button',{name:/^Edit image/}).boundingBox(),pb=await panel.boundingBox();assert(b.y>=pb.y-1&&b.y+b.height<=pb.y+50,'Edit header stays reachable after scrolling to palette');}
  await shot(page,device,'edits');
  await panel.getByRole('button',{name:'Save side settings',exact:true}).click();
  const dismiss=page.locator('snack-bar button').first();if(await dismiss.isVisible())await dismiss.click();
  await change(page,()=>panel.locator('input[name="maxNumColors"]').fill('32'));
  await change(page,()=>panel.getByRole('button',{name:'Import saved side settings',exact:true}).click());
  assert.equal(await panel.locator('input[name="maxNumColors"]').inputValue(),'64');
  item.checks.push('Palette toggle, colors and dithering work; Save and Import restore actual settings');
  if(phone){await panel.getByRole('button',{name:/^Edit image/}).click();assert.equal(await panel.evaluate(e=>e.scrollTop),0);}
  item.downloads.push(await saveDownload(page,device,'resized-palette'));
  assert.deepEqual([item.downloads.at(-1).width,item.downloads.at(-1).height],[480,320]);
  if(phone){await panel.getByRole('button',{name:/^Edit image/}).click();assert.equal(await panel.evaluate(e=>e.scrollTop),0);}
  await panel.getByRole('button',{name:'Copy settings to other side',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('two-up canvas').width===480,null,{timeout:60000});
  item.checks.push('Copy settings updates the other preview and resized palette WebP downloads at 480×320');
  if(phone){await panel.getByRole('button',{name:/^Edit image/}).click();assert.equal(await panel.evaluate(e=>e.scrollTop),0);}
  if(phone){
   await panel.getByRole('button',{name:/^Edit image/}).click();
   await change(page,()=>format.selectOption('identity'));
   assert(await panel.getByRole('heading',{name:'Compress',exact:true}).isVisible());
   await change(page,()=>format.selectOption({label:'WebP'}));
   await panel.getByRole('button',{name:/^Edit image/}).click();
   item.checks.push('Original Image and WebP remain reachable from the expanded Edit header');
  }
  await settings(page,phone,false);await fit(page);
  const smaller=phone?{width:viewport.width,height:viewport.height-70}:{width:390,height:640};
  await page.setViewportSize(smaller);await page.waitForTimeout(500);item.fittedResize=await geometry(page);whole(item.fittedResize,'Fit survives viewport resize');assert.equal(item.fittedResize.fit,'true');assert.equal(item.fittedResize.divider,50);
  await page.getByRole('button',{name:'Zoom in',exact:true}).click();await page.waitForTimeout(100);const manual=await geometry(page);assert.equal(manual.fit,'false');
  await page.setViewportSize(viewport);await page.waitForTimeout(500);const resizedManual=await geometry(page);assert(Math.abs(manual.scale-resizedManual.scale)<.002);item.manualResize={before:rounded(manual.scale),after:rounded(resizedManual.scale)};
  await page.getByRole('button',{name:/^Zoom \d+ percent, edit zoom$/}).press('Enter');const zoom=page.getByRole('spinbutton',{name:'Zoom percentage'});await zoom.fill('26');await zoom.press('Tab');const numeric=await geometry(page);assert(Math.abs(numeric.scale-.26)<.002);
  const x=phone?numeric.stage.left+30:numeric.stage.left+numeric.stage.width*.4,y=numeric.stage.top+(phone?30:120);
  if(phone)await touchMove(page,ctx,x,y,24,12);else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+24,y+12,{steps:5});await page.mouse.up()}
  const panned=await geometry(page);assert(Math.abs(panned.image.left-numeric.image.left)>10);assert.equal(panned.fit,'false');
  const originalTransform=await page.locator('pinch-zoom').first().evaluate(e=>({scale:e.scale,x:e.x,y:e.y}));
  item.deliberate26={before:originalTransform,transitions:[]};
  for(const next of [{width:390,height:640},{width:320,height:568}]){
   await page.setViewportSize(next);await page.waitForTimeout(450);
   await settings(page,true,true);
   const mobilePanel=page.locator('multi-panel > :nth-child(4)'),edit=mobilePanel.getByRole('button',{name:/^Edit image/});
   if(await edit.getAttribute('aria-expanded')!=='true')await edit.press('Enter');
   await page.waitForTimeout(400);
   const now=await page.locator('pinch-zoom').first().evaluate(e=>({scale:e.scale,x:e.x,y:e.y}));
   item.deliberate26.transitions.push({viewport:next,...now});
   assert(Math.abs(now.scale-.26)<.002,'Manual26% retained through viewport/settings/Edit changes');
   assert(Math.abs(now.x-originalTransform.x)<1&&Math.abs(now.y-originalTransform.y)<1,'Manual pan transform retained');
   assert.equal((await geometry(page)).fit,'false');
  }
  await page.setViewportSize(viewport);await page.waitForTimeout(400);await fit(page);
  item.checks.push('Deliberate26% and pan survive390/320 resize plus settings and Edit expansion');
  item.checks.push('Selected Fit survives resize; manual and numeric zoom remain manual; image pan and refit work');
  await page.getByRole('button',{name:'Rotate image clockwise',exact:true}).click();await page.waitForFunction(()=>parseFloat(document.querySelector('two-up canvas').style.width)===2592,null,{timeout:60000});await page.waitForTimeout(400);whole(await geometry(page),'Fit survives rotation');
  item.checks.push('Fit survives rotation with the edited photograph');
  await shot(page,device,'finished');
  assert.deepEqual(item.errors,[]);item.passed=true;
 }catch(error){item.passed=false;item.failure=error.stack;await shot(page,device,'failure').catch(()=>{});}
 finally{await ctx.close();console.log(JSON.stringify({device,passed:item.passed,checks:item.checks.length,failure:item.failure,downloads:item.downloads}));await writeFile(out+'/replay-results.json',JSON.stringify(report,null,2)+'\n')}
}
} finally {await browser.close();await new Promise(resolve=>server.close(resolve));}
report.completedAt=new Date().toISOString();report.passed=report.cases.every(x=>x.passed);await writeFile(out+'/replay-results.json',JSON.stringify(report,null,2)+'\n');if(!report.passed)process.exitCode=1;
