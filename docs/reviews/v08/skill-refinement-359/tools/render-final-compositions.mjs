import fs from 'node:fs';
import {chromium} from 'playwright';
const root='/home/nvidia/ping/productive-ui';
const evidence=root+'/evidence/v08/skill-refinement-359', art=root+'/.artifacts/skill-refinement-359';
fs.mkdirSync(evidence+'/final-screens',{recursive:true});
const full=JSON.parse(fs.readFileSync(art+'/original-full-day-with-pending.json','utf8'));
const {drafts,history,...data}=full;
const seed={data,selected:'obs-0610',drafts,history};
const browser=await chromium.connectOverCDP('http://127.0.0.1:26969');
const results=[];
try {
for(const name of ['soundings-before','soundings-after','soundings-route-b']){
 for(const width of [1440,390,320]){
  const context=await browser.newContext({viewport:{width,height:width===1440?1000:844},hasTouch:width<500});
  try{
   await context.addInitScript(seed=>{if(!localStorage.getItem('soundings-harbour-353'))localStorage.setItem('soundings-harbour-353',JSON.stringify(seed));},seed);
   const page=await context.newPage();
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:26960/'+name+'/'+(name.endsWith('route-b')?'?composition=ledger':''));
   await page.waitForFunction(()=>window.soundingsSnapshot);
   await page.evaluate(()=>document.fonts.ready);
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const snapshot=await page.evaluate(()=>({state:window.soundingsSnapshot(),displayed:document.querySelector('#note-body').textContent,viewport:{width:innerWidth,height:innerHeight},documentWidth:document.documentElement.scrollWidth,axes:[...document.querySelectorAll('#plot text')].map(n=>{const m=n.getScreenCTM(),s=getComputedStyle(n);return {text:n.textContent,fontSize:s.fontSize,effectiveSize:parseFloat(s.fontSize)*Math.hypot(m.a,m.b),rect:n.getBoundingClientRect().toJSON()}})}));
   const stem=name+'-'+width;
   await page.screenshot({path:evidence+'/final-screens/'+stem+'.png',fullPage:false});
   if(width<500)await page.screenshot({path:evidence+'/final-screens/'+stem+'-full.png',fullPage:true});
   results.push({name,width,snapshot,errors});
   if(width===1440){
    await page.getByRole('button',{name:'Edit note',exact:true}).click();
    await page.screenshot({path:evidence+'/final-screens/'+stem+'-editing.png',fullPage:false});
   }
  }finally{await context.close();}
 }
}
fs.writeFileSync(evidence+'/final-composition-observations.json',JSON.stringify({seed,results},null,2));
console.log(JSON.stringify(results.map(r=>({name:r.name,width:r.width,documentWidth:r.snapshot.documentWidth,minimumAxis:Math.min(...r.snapshot.axes.map(x=>x.effectiveSize)),completeNote:r.snapshot.displayed===full.records[0].note,errors:r.errors})),null,2));
}finally{await browser.close();}
