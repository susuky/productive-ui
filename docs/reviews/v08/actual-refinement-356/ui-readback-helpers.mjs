
G.uiReadback=async(label,state,start,end)=>{
 const reads=[],dir=path.join(G.evidence,label);fs.mkdirSync(dir,{recursive:true});
 G.downloads=G.downloads||[];
 const started=performance.now();
 for(let i=start;i<Math.min(end,state.notes.length);i++){
  const note=state.notes[i];await G.page.goto('http://127.0.0.1:'+G.port+'/?note='+note.id);await G.page.getByLabel('筆記內容',{exact:true}).waitFor();await G.page.waitForTimeout(160);
  const title=await G.page.getByLabel('筆記標題',{exact:true}).inputValue(),text=await G.page.getByLabel('筆記內容',{exact:true}).innerText();
  const row={id:note.id,title,titleEqual:title===note.title,text,missingText:G.leafTexts(note.content).filter(x=>x&&!G.compact(text).includes(G.compact(x))),versions:[],downloads:[]};
  await G.page.screenshot({path:path.join(dir,'note-'+i+'.jpg'),type:'jpeg',quality:72});
  const links=await G.page.locator('a[aria-label^="下載附件 "]').evaluateAll(xs=>xs.map(x=>({label:x.getAttribute('aria-label'),href:x.getAttribute('href')})));
  for(const link of links){
   const id=link.href.split('/')[2];if(G.downloads.some(x=>x.phase===label&&x.id===id))continue;
   const event=G.page.waitForEvent('download',{timeout:15000});await G.page.getByRole('link',{name:link.label,exact:true}).first().click();
   const dl=await event;const file=path.join(dir,id+'-'+path.basename(dl.suggestedFilename()));await dl.saveAs(file);
   const result={phase:label,noteId:note.id,id,label:link.label,href:link.href,file,bytes:fs.statSync(file).size};row.downloads.push(result);G.downloads.push(result);
  }
  const expected=state.versions.filter(x=>x.note_id===note.id);
  if(expected.length){
   if(!await G.page.locator('.history-panel').isVisible())await G.page.getByRole('button',{name:'版本歷史',exact:true}).click();
   await G.page.getByLabel('選擇版本',{exact:true}).waitFor();
   row.availableVersionIds=await G.page.getByLabel('選擇版本',{exact:true}).locator('option').evaluateAll(xs=>xs.map(x=>x.value));
   row.missingVersionIds=expected.filter(x=>!row.availableVersionIds.includes(x.id)).map(x=>x.id);
   for(let j=0;j<expected.length;j++){
    const version=expected[j];const before=performance.now();
    await G.page.getByLabel('選擇版本',{exact:true}).selectOption(version.id);await G.page.getByRole('button',{name:'還原此版本',exact:true}).waitFor();await G.page.waitForTimeout(180);
    const body=await G.page.locator('.history-panel').innerText();let content=version.content;try{if(typeof content==='string')content=JSON.parse(content);}catch{}
    row.versions.push({id:version.id,title:version.title,body,missingText:G.leafTexts(content).filter(x=>x&&!G.compact(body).includes(G.compact(x))),contentPageButtons:await G.page.getByRole('button',{name:'下一頁版本內容',exact:true}).count(),loadMs:performance.now()-before});
    if(j===expected.length-1)await G.page.screenshot({path:path.join(dir,'history-'+i+'.jpg'),type:'jpeg',quality:72});
   }
  }
  reads.push(row);fs.writeFileSync(path.join(dir,'note-'+i+'.json'),JSON.stringify(row,null,2));
 }
 const result={range:[start,end],notes:reads.length,versions:reads.reduce((n,x)=>n+x.versions.length,0),elapsedMs:performance.now()-started,downloads:reads.reduce((n,x)=>n+x.downloads.length,0),failures:reads.filter(x=>!x.titleEqual||x.missingText.length||x.missingVersionIds?.length||x.versions.some(v=>v.missingText.length||v.contentPageButtons)).map(x=>({id:x.id,titleEqual:x.titleEqual,missingText:x.missingText,missingVersionIds:x.missingVersionIds,versions:x.versions.filter(v=>v.missingText.length||v.contentPageButtons)}))};
 fs.writeFileSync(path.join(dir,'result-'+start+'-'+end+'.json'),JSON.stringify(result,null,2));fs.writeFileSync(path.join(G.evidence,'ui-downloads.json'),JSON.stringify(G.downloads,null,2));return result;
};