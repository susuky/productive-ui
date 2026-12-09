import fs from 'node:fs';
export async function readSoundings(page,expected,dir){
 fs.mkdirSync(dir,{recursive:true});const rows=[];
 for(const r of expected.records){
  await page.locator('.observation[data-id="'+r.id+'"]').click();
  await page.evaluate(()=>scrollTo(0,0));
  const current=await page.locator('#prose').textContent(),wanted=expected.drafts[r.id]??r.note;
  rows.push({id:r.id,kind:'visible-note-or-draft',value:current,expected:wanted,equals:current===wanted});
  await page.screenshot({path:dir+'/'+r.id+'-full.jpg',type:'jpeg',quality:78,fullPage:true});
  await page.locator('#edit').click();
  const control=await page.locator('#editor').inputValue();
  rows.push({id:r.id,kind:'native-editor',value:control,expected:wanted,equals:control===wanted});
  await page.locator('#done').click();
  await page.locator('#history').click();
  const versions=[...(expected.history[r.id]||[]),r.note];
  for(let i=0;i<versions.length;i++){
   await page.locator('#versions button').nth(i).click();
   const value=await page.locator('#versionText').textContent();
   rows.push({id:r.id,kind:'version',index:i,value,expected:versions[i],equals:value===versions[i]});
   await page.locator('#historyDialog').evaluate(e=>e.scrollTop=0);
   for(let n=0;n<12;n++){
    await page.screenshot({path:dir+'/'+r.id+'-version-'+i+'-'+n+'.jpg',type:'jpeg',quality:74});
    const step=await page.locator('#historyDialog').evaluate(e=>{const before=e.scrollTop;e.scrollTop+=Math.max(100,e.clientHeight-120);return {before,after:e.scrollTop,end:e.scrollTop+e.clientHeight>=e.scrollHeight-1}});
    if(step.after===step.before)break;
    if(step.end){await page.screenshot({path:dir+'/'+r.id+'-version-'+i+'-'+(n+1)+'.jpg',type:'jpeg',quality:74});break}
   }
  }
  await page.locator('#closeHistory').click();
 }
 fs.writeFileSync(dir+'/readback.json',JSON.stringify(rows,null,2));
 return {observations:expected.records.length,versions:Object.values(expected.history).reduce((n,v)=>n+v.length,0)+expected.records.length,reads:rows.length,failures:rows.filter(r=>!r.equals)};
}
