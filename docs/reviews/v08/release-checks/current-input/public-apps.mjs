import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const out='docs/reviews/v08/release-checks/current-input/public';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const cases=[
 {id:'coffee',path:'new-product/app/',text:'品飲手記'},
 {id:'queue',path:'existing-product/app/',text:'Billing worker retry'},
 {id:'mend',path:'continuation/app/',text:'Toasters & kettles'}
];
const result={observedAt:new Date().toISOString(),release:'447ccaf411c905cd1ff871ac41da955c074e5c47',method:'Fresh browser context per deployed app and viewport; public runtime loading only. Full task replays are retained in each local matched study.',cases:[],failures:[]};
try{
 for(const item of cases)for(const viewport of [{width:1440,height:900},{width:390,height:664}]){
  const context=await browser.newContext({viewport});const page=await context.newPage();const errors=[],httpFailures=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)httpFailures.push({url:r.url(),status:r.status()});});
  const url='https://susuky.github.io/productive-ui/studies/current-input/'+item.path;
  const response=await page.goto(url,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
  const observed=await page.evaluate(()=>({title:document.title,text:document.body.innerText,overflow:document.documentElement.scrollWidth>innerWidth,loadedImages:[...document.images].every(i=>i.complete&&i.naturalWidth>0),buttons:document.querySelectorAll('button').length}));
  const row={id:item.id,url,status:response.status(),viewport,title:observed.title,expectedContentPresent:observed.text.includes(item.text),overflow:observed.overflow,loadedImages:observed.loadedImages,buttons:observed.buttons,pageErrors:errors,httpFailures};
  await page.screenshot({path:out+'/'+item.id+'-'+viewport.width+'.jpg',type:'jpeg',quality:85});
  result.cases.push(row);if(row.status!==200||!row.expectedContentPresent||row.overflow||!row.loadedImages||errors.length||httpFailures.length)result.failures.push(item.id+' '+viewport.width);
  await context.close();
 }
}finally{await browser.close();}
await writeFile(out+'/observations.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));if(result.failures.length)process.exitCode=1;
