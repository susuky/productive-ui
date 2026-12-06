import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
const root='/home/nvidia/ping/productive-ui', out=path.join(root,'evidence/v08/ordinary-refinement-37/final-native-replay');
await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const sources={coffee:'attempt-3/coffee-after-native-after.json',pottery:'attempt-2/pottery-after-native-after.json',workspace:'attempt-3/workspace-after-native-after.json'};
const results=[];
const write=(name,data)=>fs.writeFile(path.join(out,name),JSON.stringify(data,null,2)+'\n');
function diff(a,b,p='$',list=[]){if(a===b)return list;if(a&&b&&typeof a==='object'&&typeof b==='object'){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))diff(a[k],b[k],p+'.'+k,list);}else list.push({path:p,before:a,after:b});return list;}
function records(a,b){const after=new Map(b.map(v=>[v.id,v]));return a.flatMap(v=>diff(v,after.get(v.id),'id:'+v.id));}
async function getDownload(page,click,name){const p=page.waitForEvent('download');await click();await(await p).saveAs(path.join(out,name));return JSON.parse(await fs.readFile(path.join(out,name),'utf8'));}
async function run(kind){
 const context=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true,reducedMotion:'reduce'});
 const page=await context.newPage();page.setDefaultTimeout(12000);
 const result={kind,at:new Date().toISOString(),source:sources[kind],pageErrors:[]};page.on('pageerror',e=>result.pageErrors.push(String(e)));
 const file=path.join(root,'evidence/v08/ordinary-refinement-37',sources[kind]),before=JSON.parse(await fs.readFile(file,'utf8'));
 try{
  await page.goto('http://127.0.0.1:19512/after/'+(kind==='workspace'?'workspace/demo/':kind+'/'),{waitUntil:'networkidle'});
  if(kind==='coffee'){
   await page.locator('#dataMenu>summary').click();const fc=page.waitForEvent('filechooser');await page.locator('#importNotes').click();await(await fc).setFiles(file);await page.waitForFunction(()=>document.querySelector('#allCount')?.textContent==='8');
   await page.reload({waitUntil:'networkidle'});await page.locator('#dataMenu>summary').click();
   result.after=await getDownload(page,()=>page.locator('#exportNotes').click(),'coffee-native-fresh.json');
   result.recordDifferences=records(before.notes,result.after.notes);result.counts={before:before.notes.length,after:result.after.notes.length};
   result.fullExportDifferences=diff(before,result.after);
   await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
   result.cache=await page.evaluate(async()=>{const names=await caches.keys();return await Promise.all(names.map(async name=>({name,urls:(await(await caches.open(name)).keys()).map(r=>r.url)})));});
   await context.setOffline(true);await page.reload({waitUntil:'load'});await page.locator('#allCount').waitFor();await page.waitForFunction(()=>document.querySelector('#allCount')?.textContent==='8');
   result.offline={count:await page.locator('#allCount').textContent(),css:await page.locator('.brand').evaluate(e=>({font:getComputedStyle(e).fontFamily,color:getComputedStyle(e).color})),title:await page.title()};
   await page.screenshot({path:path.join(out,'coffee-first-install-offline.png')});
  }else if(kind==='pottery'){
   await page.locator('#data-menu-button').click();const fc=page.waitForEvent('filechooser');await page.getByRole('menuitem',{name:'匯入課程資料',exact:true}).click();await(await fc).setFiles(file);await page.locator('#submit-form').click();await page.waitForFunction(()=>document.querySelectorAll('.course-item').length===7);
   await page.reload({waitUntil:'networkidle'});await page.locator('#data-menu-button').click();
   result.after=await getDownload(page,()=>page.getByRole('menuitem',{name:'下載資料備份',exact:true}).click(),'pottery-native-fresh.json');
   result.recordDifferences=records(before.classes,result.after.classes);
   result.counts={before:before.classes.length,after:result.after.classes.length,peopleBefore:before.classes.reduce((n,c)=>n+c.people.length,0),peopleAfter:result.after.classes.reduce((n,c)=>n+c.people.length,0)};
   result.fullExportDifferences=diff(before,result.after);
  }else{
   await page.locator('.demo-options>summary').click();const fc=page.waitForEvent('filechooser');await page.locator('#import-workspace').click();await(await fc).setFiles(file);await page.locator('#confirm-notes-import').click();await page.locator('#notes-import-dialog').waitFor({state:'hidden'});
   await page.reload({waitUntil:'networkidle'});await page.locator('.demo-options>summary').click();
   result.after=await getDownload(page,()=>page.locator('#export-workspace').click(),'workspace-native-fresh.json');
   result.recordDifferences=['notes','tickets','activity'].flatMap(key=>records(before.workspace[key],result.after.workspace[key]));
   result.counts=Object.fromEntries(['notes','tickets','activity'].map(key=>[key,{before:before.workspace[key].length,after:result.after.workspace[key].length}]));
   result.fullExportDifferences=diff(before,result.after);
  }
  await page.screenshot({path:path.join(out,kind+'-fresh-native-restored.png')});
  result.status=result.recordDifferences.length===0&&result.pageErrors.length===0?'passed':'failed';
 }catch(e){result.status='failed';result.error=String(e);result.stack=e.stack;await page.screenshot({path:path.join(out,kind+'-original-failure.png')}).catch(()=>{});}
 finally{await write(kind+'-complete-replay.json',result);await context.close();results.push({kind,status:result.status,counts:result.counts,recordDifferences:result.recordDifferences?.length,fullExportDifferences:result.fullExportDifferences?.length,error:result.error});}
}
try{await Promise.all(Object.keys(sources).map(run));await write('summary.json',results);console.log(JSON.stringify(results,null,2));}finally{await browser.close();}
