const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const root=process.cwd(),phase=process.argv[2]||'before',base='http://127.0.0.1:5840';
const evidence='docs/reviews/v08/showcase/refinement-7',out=path.join(evidence,phase);
fs.mkdirSync(out,{recursive:true});
const urls=phase==='before'?{queue:base+'/reviews/v08/showcase/refinement-7/before-source/queue/',margin:base+'/reviews/v08/showcase/refinement-7/before-source/margin/',afterimage:base+'/reviews/v08/showcase/refinement-7/before-source/afterimage/'}:{queue:base+'/arena/candidates/queue-v08-productive-ui-converged-2/',margin:base+'/studies/margin/',afterimage:base+'/studies/festival/'};
const result={phase,started:new Date().toISOString(),method:'Matched browser viewport and real visible-control workflows. Text stress doubles computed font sizes and numeric line heights, matching acceptance-5; this is CSS text enlargement.',checks:[],observations:[],errors:[],storage:[]};
let browser;
function check(name,actual,expected){result.checks.push({name,actual,expected,passed:JSON.stringify(actual)===JSON.stringify(expected)});}
async function capture(p,product,state,viewport){
 const selectors={queue:['.app-header','.toolbar','.detail-nav','.position','.record[data-id="REL-107"]','#detail-title','.note','#owner','.primary','.detail-reading','.next-record','.continuation','#undo'],
 margin:['.site-header','.site-header nav','.hero','.book-card','.detail-topline','.detail-content','.detail-cover','#detail-title','#detail-description','.detail-actions','#detail-save'],
 afterimage:['.site-header','.festival-intro','.film-card','#plan-view','.plan-row','.conflict-panel','.detail-art','#detail-title','.detail-synopsis','#detail-content','.detail-footer','.detail-actions']};
 const data=await p.evaluate(sels=>{
  const rect=e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return {text:(e.innerText||'').trim().slice(0,500),x:b.x,y:b.y,width:b.width,height:b.height,bottom:b.bottom,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,fontSize:s.fontSize,lineHeight:s.lineHeight,overflowY:s.overflowY};};
  return {url:location.href,viewport:{width:innerWidth,height:innerHeight},documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,scrollY,focused:document.activeElement?.id||document.activeElement?.getAttribute('aria-label'),elements:Object.fromEntries(sels.map(s=>[s,[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length).map(rect)]))};
 },selectors[product]);
 result.observations.push({product,state,viewport,...data});
 await p.screenshot({path:path.join(out,product+'-'+state+'-'+viewport+'.png')});
}
async function keepStorage(p,product,state,viewport){
 const stored=await p.evaluate(()=>({url:location.href,local:Object.fromEntries(Object.entries(localStorage)),session:Object.fromEntries(Object.entries(sessionStorage))}));
 result.storage.push({product,state,viewport,...stored});
}
async function run(product,viewportName,viewport,fn){
 if(process.argv[3] && process.argv[3]!==product)return;
 const start=performance.now(),c=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:'reduce',acceptDownloads:true});
 const p=await c.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>result.errors.push({product,viewportName,error:e.message}));
 try{await p.goto(urls[product],{waitUntil:'load'});await fn(p,viewportName);}
 catch(e){result.errors.push({product,viewportName,error:String(e)});await capture(p,product,'failed',viewportName).catch(()=>{});}
 finally{result.checks.push({name:product+' '+viewportName+' workflow duration',seconds:+((performance.now()-start)/1000).toFixed(3)});await c.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(result,null,2)+'\n');}
}
(async()=>{
try{
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});result.browser=browser.version();
 for(const [label,viewport] of [['desktop',{width:1440,height:900}],['phone',{width:390,height:640}]]){
  await run('queue',label,viewport,async(p,name)=>{
   await capture(p,'queue','entry',name);
   if(name==='desktop')await p.locator('[data-filter="blocked"]').click();else await p.locator('#status-filter').selectOption('blocked');
   await p.locator('#search').fill('Billing');await p.locator('.record[data-id="REL-107"]').click();
   await capture(p,'queue','detail',name);
   await p.locator('#owner').selectOption('Mina');await p.getByRole('button',{name:'Save changes',exact:true}).click();
   await keepStorage(p,'queue','saved',name);await p.reload();
   check('queue '+name+' saved owner after reload',await p.locator('#owner').inputValue(),'Mina');
   await p.locator('#back').click();
   check('queue '+name+' returned query',await p.locator('#search').inputValue(),'Billing');
   check('queue '+name+' returned status',await p.locator('#status-filter').inputValue(),'blocked');
   await capture(p,'queue','returned',name);
   await p.locator('.record[data-id="REL-107"]').click();await p.locator('#archive').click();
   check('queue '+name+' archive persisted',await p.evaluate(()=>JSON.parse(localStorage.getItem('release-queue')).find(x=>x.id==='REL-107').status),'archived');
   await capture(p,'queue','archived',name);
   await p.locator('#undo').focus();await p.keyboard.press('Enter');await p.reload();
   check('queue '+name+' undo restored saved owner',await p.evaluate(()=>{const r=JSON.parse(localStorage.getItem('release-queue')).find(x=>x.id==='REL-107');return[r.status,r.owner]}),['blocked','Mina']);
   const downloadPromise=p.waitForEvent('download');await p.locator('#export').click();const download=await downloadPromise;
   const csv=await new Promise(async(resolve,reject)=>{let text='';const stream=await download.createReadStream();stream.on('data',x=>text+=x);stream.on('end',()=>resolve(text));stream.on('error',reject);});
   fs.writeFileSync(path.join(out,'queue-export-'+name+'.csv'),csv);
   check('queue '+name+' CSV record count',csv.trim().split(/\r?\n/).length-1,8);
   check('queue '+name+' CSV includes actual saved owner',csv.includes('"REL-107","Billing worker retry","Billing","Mina","blocked"'),true);
   await p.locator('.record[data-id="REL-107"]').click();await p.locator('#owner').selectOption('Nora');await p.locator('#back').click();await p.locator('.record[data-id="REL-107"]').click();
   check('queue '+name+' unsaved draft on return',await p.locator('#owner').inputValue(),'Nora');
   await keepStorage(p,'queue','draft-and-saved-owner',name);await capture(p,'queue','draft',name);
  });
  await run('margin',label,viewport,async(p,name)=>{
   await capture(p,'margin','entry',name);
   await p.getByRole('button',{name:'Essays',exact:true}).click();await p.getByPlaceholder('Search title or author').fill('Quiet');await p.getByRole('button',{name:'The Shape of a Quiet Day',exact:true}).click();
   await capture(p,'margin','detail',name);
   await p.getByRole('button',{name:'Save to reading list',exact:true}).click();await p.reload();
   check('margin '+name+' saved book after reload',await p.locator('#detail-save').getAttribute('aria-label'),'Remove from reading list');
   await p.locator('#close-dialog').click();await p.locator('#book-dialog').waitFor({state:'hidden'});
   check('margin '+name+' returned query',await p.locator('#search-input').inputValue(),'Quiet');
   check('margin '+name+' returned category',await p.locator('[data-category="Essays"]').getAttribute('aria-pressed'),'true');
   await p.locator('#list-nav').click();await capture(p,'margin','one-book-list',name);
   await p.getByRole('button',{name:'Remove The Shape of a Quiet Day from reading list',exact:true}).click();
   await p.getByRole('button',{name:'Undo',exact:true}).focus();await p.keyboard.press('Enter');await p.reload();
   check('margin '+name+' Undo reload actual list',await p.evaluate(()=>JSON.parse(localStorage.getItem('margin-reading-list'))),['quiet-day']);
   check('margin '+name+' list count after Undo',await p.locator('#list-count').innerText(),'1');
   await capture(p,'margin','undo-reload',name);await keepStorage(p,'margin','saved-list-after-undo',name);
  });
  await run('afterimage',label,viewport,async(p,name)=>{
   await capture(p,'afterimage','entry',name);
   await p.getByLabel('Filter screenings by room').selectOption('Studio');await p.getByRole('button',{name:'View film: Letters in Motion',exact:true}).click();
   await capture(p,'afterimage','detail',name);
   await p.locator('#film-dialog [data-save="letters"]').click();await p.locator('#close-dialog').click();
   check('afterimage '+name+' returned room',await p.locator('#room-filter').inputValue(),'Studio');
   await p.locator('#room-filter').selectOption('all');await p.getByRole('button',{name:'Add to my day: The Shape of Everyday',exact:true}).click();await p.locator('.site-header [data-view="plan"]').click();
   check('afterimage '+name+' actual conflict',(await p.locator('.conflict-panel h2').innerText()).replace(/\s+/g,' ').trim(),'11:40–12:10 overlap 30 min');
   await capture(p,'afterimage','overlap',name);
   await p.getByRole('button',{name:'Keep Letters in Motion',exact:true}).click();await capture(p,'afterimage','one-film-plan',name);
   check('afterimage '+name+' resolved total',(await p.locator('.plan-summary').innerText()).replace(/\s+/g,' ').trim(),'1 screening · 55 min No overlaps');
   await p.getByRole('button',{name:'Undo',exact:true}).focus();await p.keyboard.press('Enter');await p.reload();
   check('afterimage '+name+' Undo reload count',await p.locator('.plan-row').count(),2);
   check('afterimage '+name+' Undo reload conflict',await p.locator('.conflict-panel').count(),1);
   await keepStorage(p,'afterimage','overlap-after-undo',name);await capture(p,'afterimage','undo-reload',name);
   await p.getByRole('button',{name:'Keep Letters in Motion',exact:true}).click();await p.reload();
   check('afterimage '+name+' resolved reload',(await p.locator('.plan-summary').innerText()).replace(/\s+/g,' ').trim(),'1 screening · 55 min No overlaps');
   await keepStorage(p,'afterimage','resolved',name);
  });
 }
 for(const product of ['queue','margin','afterimage']){
  await run(product,'text-2x',{width:390,height:640},async(p,name)=>{
   if(product==='queue')await p.locator('.record[data-id="REL-107"]').click();
   if(product==='margin')await p.getByRole('button',{name:'The Shape of a Quiet Day',exact:true}).click();
   if(product==='afterimage')await p.getByRole('button',{name:'View film: Letters in Motion',exact:true}).click();
   await p.evaluate(()=>{const values=[...document.querySelectorAll('body,body *')].map(e=>{const s=getComputedStyle(e);return[e,parseFloat(s.fontSize),parseFloat(s.lineHeight)]});for(const[e,f,l]of values){if(f)e.style.setProperty('font-size',f*2+'px','important');if(l)e.style.setProperty('line-height',l*2+'px','important')}});
   await capture(p,product,'enlarged',name);
   if(product==='queue'){
    const readable=p.locator('.detail-reading');if(await readable.count())await readable.evaluate(e=>e.scrollTop=e.scrollHeight);else await p.locator('#detail').evaluate(e=>e.scrollTop=e.scrollHeight);
   }else{
    const content=p.locator(product==='margin'?'.detail-content':'#detail-content');
    const ownsScroll=await content.evaluate(e=>e.scrollHeight>e.clientHeight+1&&['auto','scroll'].includes(getComputedStyle(e).overflowY));
    await (ownsScroll?content:p.locator('dialog')).evaluate(e=>e.scrollTop=e.scrollHeight);
   }
   await capture(p,product,'enlarged-reading-end',name);
   if(product==='margin'){await p.locator('#close-dialog').click();await p.locator('#book-dialog').waitFor({state:'hidden'});await p.evaluate(()=>scrollTo(0,0));await capture(p,product,'enlarged-navigation',name);}
  });
 }
}finally{
 if(browser)await browser.close();
 result.finished=new Date().toISOString();result.summary={passed:result.checks.filter(x=>x.passed===true).length,failed:result.checks.filter(x=>x.passed===false).length,errors:result.errors.length};
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify(result.summary));if(result.summary.failed||result.errors.length)process.exitCode=1;
}
})().catch(e=>{console.error(e);process.exitCode=1});
