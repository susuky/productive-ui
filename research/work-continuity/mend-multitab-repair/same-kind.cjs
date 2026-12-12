const {run,open,options,fs,path,assert,out}=require('./common.cjs');
run('after-same-kind',async({browser,root})=>{
 const results=[];
 for(const kind of ['note','session'])for(const reverse of [false,true]){
  const c=await browser.newContext(options([320,568]));const pages=[await c.newPage(),await c.newPage()];for(const p of pages){p.setDefaultTimeout(6000);await open(p,'/apps/mend/')}
  const rows=[['s1','Toasters & kettles','10:41','Blue key. 藍'],['s3','Bikes back on the road','12:23','Red patch. 紅']];
  for(const i of reverse?[1,0]:[0,1]){
   const p=pages[i],r=rows[i],b=n=>p.getByRole('button',{name:n,exact:true});
   if(kind==='note'){await b('Notes for '+r[1]).tap();await b('Edit notes for '+r[1]).tap();await p.getByLabel('Handover notes',{exact:true}).fill(r[3]);await b('Close notes').tap()}
   else{await b('Edit '+r[1]).tap();await p.getByLabel('Ends',{exact:true}).fill(r[2]);await b('Close editor and keep draft').tap()}
   await p.close();
  }
  const p=await c.newPage();await open(p,'/apps/mend/');await p.getByRole('button',{name:'Resume 2 drafts',exact:true}).waitFor();await p.locator('summary',{hasText:'Files'}).tap();const dl=p.waitForEvent('download');await p.getByRole('button',{name:'Save workspace (.json)',exact:true}).tap();const d=await dl,file=path.join(root,kind+'-'+reverse+'.json');await d.saveAs(file);const data=JSON.parse(fs.readFileSync(file,'utf8'));
  for(const r of rows)assert(kind==='note'?data.noteDrafts.some(([id,v])=>id===r[0]&&v===r[3]):data.sessionDrafts.some(([id,v])=>id===r[0]&&v.end===r[2]));
  assert.equal(data.sessions.find(s=>s.id==='s1').end,'10:45');assert.equal(data.sessions.find(s=>s.id==='s3').end,'12:30');results.push({kind,reverse,passed:true});await c.close();
 }
 out('result.json',results);console.log(results);
});
