import fs from 'node:fs';
import {chromium,launch,urls,input,artifacts,ready,nativeImport,nativeExport,equal,nativeState,resetScroll,screenshot,metrics,write,enlargeText,restoreText} from './common.mjs';
const results=[];
async function wheelReveal(p,selector){
 await resetScroll(p);const start=await metrics(p),steps=[];
 for(let n=0;n<12;n++){
  const m=await metrics(p),e=m.controls[selector];
  if(e.fullyInClip&&e.centerUncovered)break;
  const wr=await p.locator('.work-body').boundingBox(),fr=await p.locator('#job-form').boundingBox();
  const y=Math.max(15,Math.min(m.innerHeight-m.stickyFootprint-20,Math.max(wr.y+30,m.innerHeight*.48)));
  const x=Math.max(20,Math.min(m.innerWidth-20,fr.x+fr.width/2));
  const desired=e.y-(m.innerHeight-m.stickyFootprint)*.35;
  const delta=Math.sign(desired||1)*Math.max(40,Math.min(m.innerHeight*.65,Math.abs(desired)));
  await p.mouse.move(x,y);await p.mouse.wheel(0,delta);await p.waitForTimeout(100);steps.push(delta);
 }
 await p.locator(selector).click();
 const end=await metrics(p);
 return {selector,method:'native mouse wheel until fully in clipping bounds and its center is uncovered, then native click; same rule before/after',wheelDeltas:steps,scrollMovementCSSpx:Object.keys(start.scrolls).reduce((n,k)=>n+Math.abs(end.scrolls[k]-start.scrolls[k]),0),start,end,passed:end.controls[selector].fullyInClip&&end.controls[selector].centerUncovered};
}
const browser=await chromium.launch(launch);
try{
 for(const version of ['after']){
  for(const [width,height,mode] of [[1440,1000,'root2'],[320,568,'fixed2'],[320,568,'root2'],[390,844,'fixed2']]){
   const ctx=await browser.newContext({viewport:{width,height},serviceWorkers:'block'}),p=await ctx.newPage();await ready(p,urls[version]);await nativeImport(p);
   const enlarged=await p.evaluate(enlargeText,{factor:2,includeRoot:mode==='root2'});
   await resetScroll(p);const initial=await metrics(p);const copies=await wheelReveal(p,'#quantity');await screenshot(p,'accepted-wheel-'+version+'-'+width+'-'+mode+'-copies');
   const save=await wheelReveal(p,'#save');const result={version,width,height,mode,enlargementComplete:enlarged.complete,initial,copies,save};results.push(result);write('accepted-native-wheel.json',results);
   console.log(JSON.stringify({type:'wheel',version,width,mode,copiesScroll:copies.scrollMovementCSSpx,copiesVisible:copies.passed,saveScroll:save.scrollMovementCSSpx,saveVisible:save.passed,sticky:copies.end.stickyFootprint,usable:copies.end.usableEditingHeight}));
   await ctx.close();
  }
 }
 for(const [width,height] of [[1440,1000],[390,844],[320,568]]){
  for(const includeRoot of [true,false]){
   const mode=includeRoot?'root2':'fixed2',ctx=await browser.newContext({viewport:{width,height},serviceWorkers:'block'}),p=await ctx.newPage();await ready(p,urls.after);await nativeImport(p,'original-pending-transfer.json');
   await p.locator('#save-message').click();const enlarged=await p.evaluate(enlargeText,{factor:2,includeRoot});await screenshot(p,'accepted-review-'+width+'-'+mode);
   const dialog=await p.locator('#changes-dialog').evaluate(e=>({width:e.clientWidth,scrollWidth:e.scrollWidth,height:e.clientHeight,scrollHeight:e.scrollHeight,text:e.innerText}));await p.locator('.price-change').scrollIntoViewIfNeeded();await screenshot(p,'accepted-review-'+width+'-'+mode+'-price');await p.keyboard.press('Escape');await p.evaluate(restoreText);
   await p.locator('#discard').click();await p.locator('#compare').click();const compareScale=await p.evaluate(enlargeText,{factor:2,includeRoot});await screenshot(p,'accepted-compare-'+width+'-'+mode);
   const options=await p.locator('.quantity-option').allTextContents();await p.locator('[data-quantity="420"]').click();await p.locator('#save').click();await p.reload();await p.waitForFunction(()=>document.querySelector('#quantity').value==='420');
   const expected=structuredClone(input);expected.jobs[0].quantity=420;
   const result={type:'dialogs',width,height,mode,enlargementComplete:enlarged.complete,compareEnlargementComplete:compareScale.complete,dialog,options,saveEqual:equal(await nativeExport(p,'accepted-dialog-'+width+'-'+mode+'-saved.json'),expected)};
   write('accepted-dialog-'+width+'-'+mode+'.json',result);console.log(JSON.stringify(result));await ctx.close();
  }
 }
}finally{await browser.close();}
for(const version of ['after']){
 const ctx=await chromium.launchPersistentContext(artifacts+'/accepted-native200-'+version,{...launch,viewport:{width:1440,height:1000},serviceWorkers:'block'});
 try{
  const p=ctx.pages()[0];await ready(p,urls[version]);await nativeImport(p);
  const settings=await ctx.newPage();await settings.goto('chrome://settings/appearance');await settings.locator('#zoomLevel').selectOption('2');await p.bringToFront();await resetScroll(p);
  const initial=await metrics(p);await screenshot(p,'accepted-native200-'+version+'-entry');
  const physical=await ctx.newCDPSession(p);const capture=await physical.send('Page.captureScreenshot',{format:'png',fromSurface:false,captureBeyondViewport:false});fs.writeFileSync(artifacts.replace('/.artifacts/','/evidence/v08/')+'/accepted-native200-'+version+'-physical.png',Buffer.from(capture.data,'base64'));
  const copies=await wheelReveal(p,'#quantity');const save=await wheelReveal(p,'#save');
  await p.locator('#compare').click();const options=await p.locator('.quantity-option').allTextContents();await screenshot(p,'accepted-native200-'+version+'-compare');await p.locator('[data-quantity="420"]').click();await p.locator('#save').click();await p.reload();await p.waitForFunction(()=>document.querySelector('#quantity').value==='420');
  const expected=structuredClone(input);expected.jobs[0].quantity=420;const saved=await nativeExport(p,'accepted-native200-'+version+'-saved.json');
  const result={version,method:'Native Chrome settings appearance zoomLevel=2; no emulated viewport zoom',initial,copies,save,options,nativeGeometry:initial.outerWidth===1440&&initial.innerWidth===720&&initial.dpr===2,savedEqual:equal(saved,expected)};
  write('accepted-native200-'+version+'.json',result);console.log(JSON.stringify({type:'native200',version,outer:initial.outerWidth,inner:initial.innerWidth,dpr:initial.dpr,copiesY:initial.controls['#quantity'].y,copiesScroll:copies.scrollMovementCSSpx,saveScroll:save.scrollMovementCSSpx,sticky:copies.end.stickyFootprint,copiesVisible:copies.passed,saveVisible:save.passed,savedEqual:result.savedEqual}));
 }finally{await ctx.close();}
}
