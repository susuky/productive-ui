import fs from 'node:fs';
export async function runFullReadback(page,phase,expectedFile,base) {
 const data=JSON.parse(fs.readFileSync(expectedFile,'utf8'));
 const out=base+'/'+phase;
 fs.mkdirSync(out,{recursive:true});fs.mkdirSync(out+'/screens',{recursive:true});fs.mkdirSync(out+'/downloads',{recursive:true});
 const journal=(x)=>fs.appendFileSync(out+'/events.jsonl',JSON.stringify({...x,at:new Date().toISOString()})+'\n');
 const fragments=x=>typeof x==='string'?[]:Array.isArray(x)?x.flatMap(fragments):x&&typeof x==='object'?[...(typeof x.text==='string'?[x.text]:[]),...Object.entries(x).filter(([k])=>k!=='text').flatMap(([,v])=>fragments(v))]:[];
 const norm=x=>x.replace(/\s+/gu,'');
 const missing=(expected,actual)=>fragments(expected).filter(x=>x.trim()&&!norm(actual).includes(norm(x)));
 async function captures(loc,prefix) {
  const dims=await loc.evaluate(e=>({height:e.clientHeight,total:e.scrollHeight}));
  const shots=[]; const step=Math.max(100,dims.height-100);
  for(let y=0; y<dims.total; y+=step){
   const actual=await loc.evaluate((e,y)=>{e.scrollTop=y;return e.scrollTop},y);
   await page.waitForTimeout(70);
   const file=out+'/screens/'+prefix+'-'+String(shots.length+1).padStart(2,'0')+'.jpg';
   await page.screenshot({path:file,quality:70}); shots.push({file,scrollTop:actual});
   if(actual+dims.height>=dims.total-2)break;
  }
  return {dims,shots};
 }
 async function open(note) {
  const panel=page.locator('.history-panel');
  if(await panel.isVisible())await panel.getByRole('button',{name:'關閉面板',exact:true}).click();
  await page.getByRole('button',{name:'所有筆記',exact:true}).click();
  const list=page.locator('.note-list');await list.evaluate(e=>e.scrollTop=0);
  const loc=page.locator('[data-note-id="'+note.id+'"]');
  for(let i=0; i<30&&await loc.count()===0;i++){await list.evaluate(e=>e.scrollTop+=e.clientHeight-80);await page.waitForTimeout(80);}
  await loc.click();
  await page.waitForFunction(title=>document.querySelector('textarea[aria-label="筆記標題"]')?.value===title,note.title);
  await page.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor();
  await page.waitForTimeout(180);
 }
 let notes=0,versions=0,downloads=0,failures=0;
 for(let ni=0;ni<data.notes.length;ni++){
  const n=data.notes[ni];journal({event:'note-start',id:n.id,title:n.title});
  try{
   await open(n);
   const editor=page.getByRole('textbox',{name:'筆記內容',exact:true});
   const text=await editor.innerText();
   const blocks=await editor.locator('.bn-block-outer').evaluateAll(es=>es.map(e=>({id:e.getAttribute('data-id'),text:e.innerText,html:e.outerHTML})));
   const current={id:n.id,title:await page.getByRole('textbox',{name:'筆記標題',exact:true}).inputValue(),text,blocks,missing:missing(n.content,text),capture:await captures(page.locator('.note-workspace'),'n'+String(ni).padStart(2,'0'))};
   fs.writeFileSync(out+'/note-'+n.id+'.json',JSON.stringify(current,null,2));notes++;
   journal({event:'note-read',id:n.id,blocks:blocks.length,missing:current.missing,shots:current.capture.shots.length});
   for(const a of data.attachments.filter(a=>a.note_id===n.id)){
    const dlLoc=editor.locator('a[download][href*="'+a.id+'"]');
    if(await dlLoc.count()!==1){journal({event:'attachment-ui-missing',id:a.id,note:n.id,count:await dlLoc.count()});failures++;continue;}
    const p=page.waitForEvent('download');
    await dlLoc.click();
    const dl=await p;
    const path=out+'/downloads/'+a.id+'--'+a.name;
    await dl.saveAs(path);
    journal({event:'attachment-downloaded',id:a.id,path,suggested:dl.suggestedFilename()});downloads++;
   }
   const vs=data.versions.filter(v=>v.note_id===n.id);
   if(vs.length){
    await page.getByRole('button',{name:'版本歷史',exact:true}).click();
    await page.getByLabel('選擇版本',{exact:true}).waitFor();
    for(let vi=0;vi<vs.length;vi++){
     const v=vs[vi];await page.getByLabel('選擇版本',{exact:true}).selectOption(v.id);
     const pre=page.locator('.version-preview pre[aria-label="版本內容"]');
     const sourceContent=typeof v.content==='string'?JSON.parse(v.content):v.content;
     const hasText=fragments(sourceContent).some(t=>t.trim());
     if(hasText)await pre.waitFor();else await page.locator('.version-preview').getByText('沒有文字內容',{exact:true}).waitFor();
     await page.waitForTimeout(180);
     const vt=hasText?await pre.innerText():'';
     const record={id:v.id,note_id:n.id,title:await page.locator('.version-preview h3').innerText(),text:vt,missing:missing(sourceContent,vt),capture:await captures(hasText?pre:page.locator('.version-preview'),'v'+String(ni).padStart(2,'0')+'-'+String(vi).padStart(2,'0'))};
     fs.writeFileSync(out+'/version-'+v.id+'.json',JSON.stringify(record,null,2));versions++;
     journal({event:'version-read',id:v.id,note:n.id,missing:record.missing,shots:record.capture.shots.length});
    }
   }
  }catch(error){failures++;journal({event:'first-failure',note:n.id,error:String(error),stack:error.stack});await page.screenshot({path:out+'/screens/failure-'+n.id+'.jpg',quality:80});}
 }
 const result={notes,versions,downloads,failures,expected:{notes:data.notes.length,versions:data.versions.length,attachments:data.attachments.length}};
 fs.writeFileSync(out+'/summary.json',JSON.stringify(result,null,2));journal({event:'completed',...result});console.log(JSON.stringify(result));return result;
}