import fs from 'node:fs';import path from 'node:path';
export async function run(label){
 const {S,E,textSheet,wait}=globalThis,p=S.pages.atlas,cdp=await S.context.newCDPSession(p),origin=new URL(p.url()).origin;
 const results=[];
 for(const [view,url] of [['today',origin+'/#/overview'],['workout',origin+'/#/train?session=e9367b37-f308-4a03-bfe6-051f4db062db']]){
  for(const [width,height] of [[1440,900],[390,844],[320,568]]){
   await textSheet.reset(p);await p.evaluate(()=>document.getElementById('atlas301-spacing-text200')?.remove());await p.setViewportSize({width,height});await p.goto(url,{waitUntil:'domcontentloaded'});
   await p.locator(view==='today'?'.today-workout':'.routine-set-table').first().waitFor();await wait(200);
   await textSheet.apply(p);
   await p.evaluate(()=>{
    const root=parseFloat(getComputedStyle(document.documentElement).fontSize),style=document.createElement('style');
    style.id='atlas301-spacing-text200';
    style.textContent='html{font-size:'+root*2+'px!important}\n'+window.__refinement294TextSelectors.map(x=>x.selector+'{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}'+(document.querySelector(x.selector)?.tagName==='P'?x.selector+'{margin-block-end:2em!important}':'')).join('\n');
    document.head.append(style);window.scrollTo(0,0);for(const el of document.querySelectorAll('*'))if(el.scrollTop)el.scrollTop=0;
   });
   await wait(200);
   const measured=await textSheet.measure(p),metrics=await p.evaluate(()=>({innerWidth,innerHeight,dpr:devicePixelRatio,bodyWidth:document.body.scrollWidth,rootWidth:document.documentElement.scrollWidth,rootFont:getComputedStyle(document.documentElement).fontSize,firstWeightY:document.querySelector('.metric-weight input')?.getBoundingClientRect().y,headerHeight:document.querySelector('.workout-session-header')?.getBoundingClientRect().height}));
   const name=label+'-'+view+'-'+width+'-spacing200',shot=await cdp.send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:false});fs.writeFileSync(path.join(E,'screenshots',name+'.png'),Buffer.from(shot.data,'base64'));
   results.push({name,method:'Computed font 200%, root 200%, line 1.5, letter spacing .12em, word spacing .16em, paragraph end 2em; viewport and DPR fixed.',metrics,measured,screenshot:'screenshots/'+name+'.png',text:await p.locator('body').innerText()});fs.writeFileSync(path.join(E,label+'-spacing200.json'),JSON.stringify(results,null,2));
  }
 }
 await p.reload();await p.setViewportSize({width:1440,height:900});await cdp.detach();
 return {label,cases:results.length,allDoubled:results.every(x=>x.measured.allDoubled),overflow:results.filter(x=>x.metrics.bodyWidth>x.metrics.innerWidth+1||x.metrics.rootWidth>x.metrics.innerWidth+1).map(x=>({name:x.name,...x.metrics}))};
}
