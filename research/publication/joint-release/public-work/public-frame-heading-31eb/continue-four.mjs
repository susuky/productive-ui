import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
export async function continueJourney(page,project,browser,out,width,height,base){
 const id=project.id,report={id,width,height,checks:[]};
 const press=async(p,name)=>{const b=p.getByRole('button',{name,exact:true});await (width<600?b.tap():b.click());};
 const fill=(p,name,value)=>p.getByLabel(name,{exact:true}).fill(value);
 const download=async(p,name,suffix)=>{await writeFile(out+'/'+id+'-'+width+'-before-download.txt',await p.locator('body').ariaSnapshot());const [file]=await Promise.all([p.waitForEvent('download'),press(p,name)]);const dest=out+'/'+id+'-'+width+'-'+suffix;await file.saveAs(dest);return {path:dest,text:await readFile(dest,'utf8')};};
 const openData=async p=>{
  if(await p.getByRole('dialog').count()&&await p.getByRole('dialog').first().isVisible())return;
  if(id==='coffee-notes'){if(await p.getByRole('button',{name:'筆記',exact:true}).isVisible())await press(p,'筆記');await p.locator('header summary:visible').click();}
  else await press(p,id==='frame-studio'?'資料與設定':'資料');
 };
 const exportName=id==='coffee-notes'?'匯出筆記':id==='frame-studio'?'匯出全部案件與草稿 JSON':'下載全部資料';
 const importName=id==='coffee-notes'?'匯入筆記':id==='frame-studio'?'匯入案件檔案 JSON':id==='cue-desk'?'匯入場務資料':'匯入店務資料';
 if(id==='cue-desk'){
  await press(page,'關閉資料');await press(page,'新增工作');await fill(page,'工作','Sound check 測試');await fill(page,'完成時間','18:00');await fill(page,'負責人','Bo');await page.getByLabel('上台前必須完成',{exact:true}).check();await fill(page,'完整交代','Check both microphones before doors.');
  await press(page,'儲存');await (width<600?page.getByRole('checkbox',{name:'完成 Sound check 測試',exact:true}).tap():page.getByRole('checkbox',{name:'完成 Sound check 測試',exact:true}).click());await page.getByRole('button',{name:'撤回完成：Sound check 測試',exact:true}).waitFor();await press(page,'撤回完成：Sound check 測試');await (width<600?page.getByRole('checkbox',{name:'完成 Sound check 測試',exact:true}).tap():page.getByRole('checkbox',{name:'完成 Sound check 測試',exact:true}).click());await page.getByRole('button',{name:'撤回完成：Sound check 測試',exact:true}).waitFor();await page.reload();
  await page.getByRole('heading',{name:'Local rehearsal 測試',exact:true}).waitFor();await page.getByLabel('流程篩選',{exact:true}).selectOption('all');assert(await page.getByRole('checkbox',{name:'撤回完成 Sound check 測試',exact:true}).isChecked());report.checks.push('Create show and cue, complete, undo, complete and reload');
  await openData(page);const handoff=await download(page,'下載交班單','handoff.txt');assert(handoff.text.includes('Sound check 測試')&&handoff.text.includes('Bo'));report.checks.push('Native handoff download contains assigned completed cue');
 }else if(id==='shoe-bench'){
  await press(page,'關閉');await press(page,'收尾款 650');await press(page,'撤回收款');await page.getByRole('button',{name:'收尾款 650',exact:true}).waitFor();await press(page,'重做收款');await page.getByText('已付清',{exact:true}).waitFor();
  await press(page,'修好了');await press(page,'記錄已通知');await press(page,'完成取件');await page.getByRole('button',{name:'撤回「已取件」',exact:true}).waitFor();await page.reload();await press(page,'撤回「已取件」');await page.getByRole('button',{name:'完成取件',exact:true}).waitFor();report.checks.push('850 quote, 200 deposit, 650 balance; undo and redo payment; complete workflow and undo collection after reload');await openData(page);
 }else if(id==='coffee-notes'){
  assert((await page.locator('main').innerText()).includes('粉水比 1 : 15'));await page.reload();await page.getByRole('heading',{name:'Dawn roast 測試',exact:true}).first().waitFor();report.checks.push('Save 20 g coffee, 300 g water, 1:15 recipe and tasting note through reload');await openData(page);
 }else report.checks.push('Create 20 × 30 cm frame; preserve six original jobs');
 const saved=await download(page,exportName,'source.json'),data=JSON.parse(saved.text);
 if(id==='coffee-notes'){assert.equal(data.notes.length,7);const n=data.notes.find(x=>x.bean==='Dawn roast 測試');assert.equal(n.dose,20);assert.equal(n.water,300);}
 if(id==='frame-studio'){assert.equal(data.records.length,7);assert(data.records.some(x=>JSON.stringify(x).includes('Paper sky 測試')));}
 if(id==='cue-desk'){assert.equal(data.shows.length,1);assert.equal(data.shows[0].tasks.length,1);assert.equal(data.shows[0].tasks[0].done,true);assert.equal(data.shows[0].tasks[0].owner,'Bo');}
 if(id==='shoe-bench'){assert.equal(data.records.length,1);assert.equal(Number(data.records[0].quote),850);assert.equal(Number(data.records[0].amountReceived),850);assert.equal(data.records[0].stage,'notified');}
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<600,reducedMotion:'reduce'});const q=await context.newPage();q.setDefaultTimeout(10000);q.setDefaultNavigationTimeout(30000);
 try{
  await q.goto(new URL(project.href,base).href);if(id==='frame-studio')await q.getByRole('link',{name:'繁中',exact:true}).click();await openData(q);
  const [chooser]=await Promise.all([q.waitForEvent('filechooser'),press(q,importName)]);await chooser.setFiles(saved.path);
  if(id==='frame-studio')await press(q,'匯入並合併');else if(id!=='coffee-notes')await press(q,'匯入這份資料');
  const marker=id==='coffee-notes'?'Dawn roast 測試':id==='frame-studio'?'Paper sky 測試':id==='cue-desk'?'Local rehearsal 測試':'Ada Lin';
  await q.getByRole('heading',{name:id==='frame-studio'?new RegExp('^F-[0-9]+ '+marker+'$'):marker,exact:true}).first().waitFor();await q.reload();await q.getByRole('heading',{name:id==='frame-studio'?new RegExp('^F-[0-9]+ '+marker+'$'):marker,exact:true}).first().waitFor();
  await openData(q);const transferred=await download(q,exportName,'transferred.json'),copy=JSON.parse(transferred.text);
  if(id==='coffee-notes')assert.deepEqual(copy.notes,data.notes);
  if(id==='frame-studio')assert.deepEqual(copy.records,data.records);
  if(id==='cue-desk')assert.deepEqual(copy.shows,data.shows);
  if(id==='shoe-bench')assert.deepEqual(copy.records,data.records);
  report.checks.push('Export, import into clean browser, reload and download again preserves all business records');
  await q.screenshot({path:out+'/'+id+'-'+width+'-transferred.jpg',quality:82});
  report.passed=true;
 }catch(e){await q.screenshot({path:out+'/'+id+'-'+width+'-transfer-failed.jpg',quality:82});await writeFile(out+'/'+id+'-'+width+'-transfer-failed.txt',await q.locator('body').ariaSnapshot());throw e;}
 finally{await context.close();await writeFile(out+'/'+id+'-'+width+'-journey.json',JSON.stringify(report,null,2)+'\n');}
 return report;
}
