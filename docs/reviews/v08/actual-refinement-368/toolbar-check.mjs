import fs from 'node:fs/promises';
import path from 'node:path';
export async function run(review,{label,origin,sessionId}) {
 const {page,textTools,ev}=review; const out=path.join(ev,'toolbar');await fs.mkdir(out,{recursive:true});
 await page.goto(origin+'/#/train?session='+sessionId);
 await page.locator('.workout-command-bar').waitFor();
 const records=[];
 for(const width of [1440,390,320]){
  for(const mode of ['normal','root200','body200']){
   await page.evaluate(textTools.restoreText);await page.setViewportSize({width,height:width===1440?900:844});
   const text=mode==='normal'?null:await page.evaluate(textTools.enlargeText,{factor:2,includeRoot:mode==='root200'});
   await page.evaluate(()=>window.scrollTo(0,0));
   const measurement=await page.evaluate(()=>{
    const bar=document.querySelector('.workout-command-bar');
    const selectors=['.training-date-compact','.session-set-progress','.session-local-confirmation','.workout-settings-action','.workout-tools'];
    const rect=r=>({x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom});
    const items=selectors.flatMap(selector=>[...bar.querySelectorAll(selector)].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(e=>{
     const s=getComputedStyle(e),range=document.createRange();range.selectNodeContents(e);
     return {selector,text:e.textContent,box:rect(e.getBoundingClientRect()),content:[...range.getClientRects()].filter(r=>r.width&&r.height).map(rect),style:{fontSize:s.fontSize,flex:s.flex,minWidth:s.minWidth,whiteSpace:s.whiteSpace}};
    }));
    const overlap=[];for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
     const a=items[i],b=items[j];
     for(const x of a.content)for(const y of b.content)if(Math.min(x.right,y.right)-Math.max(x.x,y.x)>1&&Math.min(x.bottom,y.bottom)-Math.max(x.y,y.y)>1){overlap.push({a:a.selector,b:b.selector});break;}
    }
    return {innerWidth,scrollWidth:document.documentElement.scrollWidth,bar:rect(bar.getBoundingClientRect()),items,overlap,
      clipped:items.filter(x=>x.content.some(r=>r.x<0||r.right>innerWidth)).map(x=>x.selector)};
   });
   await page.screenshot({path:path.join(out,label+'-'+width+'-'+mode+'.png')});
   const item={width,mode,textComplete:text?.complete??true,measurement};records.push(item);
   if(text)await fs.writeFile(path.join(out,label+'-'+width+'-'+mode+'-text.json'),JSON.stringify(text,null,2));
  }
 }
 await page.evaluate(textTools.restoreText);await page.setViewportSize({width:1440,height:900});
 await fs.writeFile(path.join(out,label+'-results.json'),JSON.stringify(records,null,2));
 return records.map(x=>({width:x.width,mode:x.mode,textComplete:x.textComplete,barHeight:x.measurement.bar.height,overflow:x.measurement.scrollWidth>x.width,overlap:x.measurement.overlap,clipped:x.measurement.clipped}));
}
