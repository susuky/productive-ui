import fs from 'node:fs';
import path from 'node:path';
export async function run(label){
 const {S,E,textSheet,wait}=globalThis,p=S.pages.atlas;
 const out={label,at:new Date().toISOString(),cases:[]};
 const folder=path.join(E,'screenshots');fs.mkdirSync(folder,{recursive:true});
 const report=path.join(E,label+'-matched-layouts.json');
 const cdp=await S.context.newCDPSession(p);
 async function reset(){await textSheet.reset(p);await p.evaluate(()=>document.getElementById('atlas301-root-text200')?.remove());}
 async function top(){await p.evaluate(()=>{window.scrollTo(0,0);for(const e of document.querySelectorAll('*'))if(e.scrollTop)e.scrollTop=0;});}
 async function capture(name,method,textMeasure){
  const metrics=await p.evaluate(()=>{
   const take=sel=>{const el=document.querySelector(sel);if(!el)return null;const s=getComputedStyle(el);return {text:(el.textContent||'').trim().slice(0,240),rect:el.getBoundingClientRect().toJSON(),fontSize:s.fontSize,lineHeight:s.lineHeight,clientHeight:el.clientHeight,scrollHeight:el.scrollHeight};};
   const weight=document.querySelector('.metric-weight input');
   return {innerWidth,innerHeight,dpr:devicePixelRatio,scale:visualViewport.scale,rootFont:getComputedStyle(document.documentElement).fontSize,bodyWidth:document.body.scrollWidth,rootWidth:document.documentElement.scrollWidth,header:take('.workout-session-header'),command:take('.workout-command-bar'),title:take('.session-title h1'),exerciseHeader:take('.routine-block>header'),firstWeight:weight?{rect:weight.getBoundingClientRect().toJSON(),fontSize:getComputedStyle(weight).fontSize}:null,todayWorkout:take('.today-workout'),todayPrimary:take('.today-workout-actions>.btn.primary'),preview:take('.today-workout-preview')};
  });
  const img=await cdp.send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:false});
  const file=path.join(folder,name+'.png');fs.writeFileSync(file,Buffer.from(img.data,'base64'));
  const entry={name,method,screenshot:'screenshots/'+name+'.png',metrics,textMeasure,body:await p.locator('body').innerText(),aria:await p.locator('body').ariaSnapshot()};
  out.cases.push(entry);fs.writeFileSync(report,JSON.stringify(out,null,2));return entry;
 }
 const origin=new URL(p.url()).origin;
 const routes=[['today',origin+'/#/overview'],['workout',origin+'/#/train?session=e9367b37-f308-4a03-bfe6-051f4db062db']];
 for(const [view,url] of routes){
  for(const [width,height] of [[1440,900],[390,844],[320,568]]){
   await reset();await p.setViewportSize({width,height});await p.goto(url,{waitUntil:'domcontentloaded'});await p.locator(view==='today'?'.today-workout':'.routine-set-table').first().waitFor();await wait(350);await top();
   await capture(label+'-'+view+'-'+width,'normal',null);
   await textSheet.apply(p);await top();await wait(160);
   await capture(label+'-'+view+'-'+width+'-text200','computed text doubled, fixed root font',await textSheet.measure(p));
   const originalRoot=await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize));
   await p.evaluate(size=>{const s=document.createElement('style');s.id='atlas301-root-text200';s.textContent='html{font-size:'+size*2+'px!important}';document.head.append(s);},originalRoot);
   await top();await wait(160);
   await capture(label+'-'+view+'-'+width+'-roottext200','computed text doubled plus root font doubled',await textSheet.measure(p));
  }
 }
 await reset();await p.setViewportSize({width:1440,height:1000});
 const settings=await S.context.newPage();await settings.goto('chrome://settings/appearance');
 await settings.locator('#zoomLevel').selectOption('2');
 for(const [view,url] of routes){
  await p.goto(url,{waitUntil:'domcontentloaded'});await p.locator(view==='today'?'.today-workout':'.routine-set-table').first().waitFor();await wait(250);await top();
  await capture(label+'-'+view+'-chrome200','Chrome appearance page zoom set to 200%',null);
 }
 await settings.locator('#zoomLevel').selectOption('1');await settings.close();
 await p.setViewportSize({width:1440,height:900});await top();await cdp.detach();
 out.complete=true;fs.writeFileSync(report,JSON.stringify(out,null,2));
 return {label,cases:out.cases.length,report,overflow:out.cases.filter(x=>x.metrics.bodyWidth>x.metrics.innerWidth+1||x.metrics.rootWidth>x.metrics.innerWidth+1).map(x=>({name:x.name,width:x.metrics.innerWidth,bodyWidth:x.metrics.bodyWidth,rootWidth:x.metrics.rootWidth})),allTextDoubled:out.cases.filter(x=>x.textMeasure).every(x=>x.textMeasure.allDoubled)};
}
