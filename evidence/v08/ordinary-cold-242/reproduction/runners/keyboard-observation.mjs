import fs from 'node:fs';
import {EVIDENCE,capture} from './harness.mjs';
export async function keyboardTrail(page,key,phase,count=10){
 const steps=[];
 for(let i=0;i<count;i++){
  await page.keyboard.press('Tab');
  const focus=await page.evaluate(()=>{
   const el=document.activeElement,r=el.getBoundingClientRect();
   return {tag:el.tagName,role:el.getAttribute('role'),name:el.getAttribute('aria-label')||el.getAttribute('placeholder')||el.innerText||el.name||'',rect:{x:r.x,y:r.y,width:r.width,height:r.height},inViewport:r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight};
  });
  steps.push({tab:i+1,...focus});
  if(i===3) await page.screenshot({path:EVIDENCE+'/'+key+'-'+phase+'-focus.jpg',type:'jpeg',quality:82});
 }
 fs.writeFileSync(EVIDENCE+'/'+key+'-'+phase+'-keyboard.json',JSON.stringify(steps,null,2));
 console.log(JSON.stringify({app:key,phase,keyboard:steps}));
 await capture(page,key,phase);
}
export async function visibleGeometry(page){
 return await page.evaluate(()=>({viewportWidth:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,viewportHeight:innerHeight}));
}
