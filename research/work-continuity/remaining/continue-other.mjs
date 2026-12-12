import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
export async function continueOther(page,project,browser,out,width,height,base){
 const id=project.id,report={id,width,height,checks:[]};
 const press=async(p,name)=>{const b=p.getByRole('button',{name,exact:true});await(width<600?b.tap():b.click());};
 const menu=async p=>{
  if(id==='manri'){const el=p.locator('#draft-menu');if(!await el.evaluate(e=>e.open))await p.locator('summary[aria-label="移轉草稿"]').click();}
  else if(id==='page-edge'){if(await p.getByRole('dialog',{name:'預留成功'}).isVisible())await p.getByRole('dialog',{name:'預留成功'}).getByRole('button',{name:'關閉',exact:true}).click();if(!await p.getByRole('dialog',{name:'書目與資料'}).isVisible())await press(p,'資料與移轉');}
  else {const el=p.locator('header details');if(!await el.evaluate(e=>e.open))await p.locator('header summary:visible').click();}
 };
 const exportName=id==='morrow-press'?'Export workspace':id==='manri'?'下載草稿 ↓':id==='page-edge'?'匯出全部資料':'匯出此裝置資料與草稿';
 const download=async(p,suffix)=>{await menu(p);const [d]=await Promise.all([p.waitForEvent('download'),press(p,exportName)]);const file=out+'/'+id+'-'+width+'-'+suffix+'.json';await d.saveAs(file);return {file,data:JSON.parse(await readFile(file,'utf8'))};};
 if(id==='morrow-press'){assert.equal(await page.getByLabel('Copies',{exact:true}).inputValue(),'240');assert.equal(await page.getByRole('status',{name:'Estimated total',exact:true}).textContent(),'$84.00');await page.reload();assert.equal(await page.getByLabel('Copies',{exact:true}).inputValue(),'240');report.checks.push('240-copy job saves and reopens at $84.00');}
 if(id==='manri'){await page.reload();assert.equal(await page.getByLabel('你的名字',{exact:true}).inputValue(),'Ada Lin');assert.equal(await page.getByLabel('拍攝人數',{exact:true}).inputValue(),'4');report.checks.push('Family request saves and reopens with four people and original contact');}
 const saved=await download(page,'source'),data=saved.data;
 if(id==='morrow-press')assert(data.jobs.some(j=>JSON.stringify(j).includes('Seed swap second proof')));
 if(id==='manri')assert(JSON.stringify(data).includes('Natural light at home.'));
 if(id==='page-edge'){assert.equal(data.data.reservations.length,1);const order=data.data.reservations[0];assert.equal(order.name,'Ada Lin');assert.equal(order.items.length,1);assert.equal(order.items[0].qty,2);assert.equal(order.items[0].price*order.items[0].qty,720);report.checks.push('Two 360-dollar books reserve for 720 with full customer details');}
 if(id==='borrowed'){assert.equal(data.tools.length,8);assert(JSON.stringify(data.tools).includes('Room 3'));report.checks.push('Loan laser level to Ada; retain all eight tools and original queues');}
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<600,reducedMotion:'reduce'}),q=await ctx.newPage();q.setDefaultTimeout(10000);
 try{
 await q.goto(new URL(project.href,base).href);
 if(id==='manri')await q.getByRole('button',{name:'選家庭',exact:true}).click();
 await menu(q);
 if(id==='page-edge'){await q.getByLabel('選擇頁邊資料檔（JSON）',{exact:true}).setInputFiles(saved.file);await press(q,'匯入並取代');await q.getByText('資料已匯入。書目、預留與草稿都已接續。',{exact:true}).waitFor();}
 else{
  const name=id==='morrow-press'?'Import workspace…':id==='manri'?'匯入草稿 ↑':'還原資料';
  const [chooser]=await Promise.all([q.waitForEvent('filechooser'),press(q,name)]);await chooser.setFiles(saved.file);
  if(id==='morrow-press')await press(q,'Import jobs');
  if(id==='borrowed')await q.getByRole('dialog',{name:'還原工具台帳',exact:true}).getByRole('button',{name:'還原資料',exact:true}).click();
  if(id==='manri')await q.getByRole('button',{name:'復原匯入',exact:true}).waitFor();
 }
 await q.reload();
 if(id==='morrow-press'){assert.equal(await q.getByLabel('Copies',{exact:true}).inputValue(),'240');await q.getByRole('heading',{name:'Seed swap second proof',exact:true}).waitFor();}
 if(id==='manri'){assert.equal(await q.getByLabel('你的名字',{exact:true}).inputValue(),'Ada Lin');assert.equal(await q.getByLabel('拍攝人數',{exact:true}).inputValue(),'4');}
 if(id==='borrowed')await q.getByRole('button',{name:'歸還 雷射水平儀',exact:true}).waitFor();
 const copy=(await download(q,'transferred')).data;
 if(id==='page-edge')assert.deepEqual(copy.data,data.data);
 else if(id==='borrowed'){assert.deepEqual(copy.tools,data.tools);assert.deepEqual(copy.drafts,data.drafts);assert.deepEqual(copy.prefs,data.prefs);}
 else assert.deepEqual(copy,data);
 assert.equal(await q.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
 await q.screenshot({path:out+'/'+id+'-'+width+'-transferred.jpg',quality:82});
 report.checks.push('Native JSON download, import into clean browser, reload and second download preserve all business data');report.passed=true;
 }catch(e){await q.screenshot({path:out+'/'+id+'-'+width+'-transfer-failed.jpg',quality:82});await writeFile(out+'/'+id+'-'+width+'-transfer-failed.txt',await q.locator('body').ariaSnapshot());throw e;}
 finally{await ctx.close();await writeFile(out+'/'+id+'-'+width+'-journey.json',JSON.stringify(report,null,2)+'\n');}
 return report;
}
