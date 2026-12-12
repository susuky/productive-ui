const {run,open,shot,wait,sizes,options,fs,path,assert,rev,out}=require('./common.cjs');
run('after-discard',async({browser,root})=>{
 const results=[];
 for(const size of [[320,480],[1440,900]]){
  const c=await browser.newContext(options(size));const p=await c.newPage();p.setDefaultTimeout(5000);const b=n=>p.getByRole('button',{name:n,exact:true});
  const act=async x=>{if(size[0]<600)await x.tap();else await x.click()};
  await open(p,'/apps/mend/');
  if(await b('Notes for Toasters & kettles').isVisible())await act(b('Notes for Toasters & kettles'));await act(b('Edit notes for Toasters & kettles'));
  await p.getByLabel('Handover notes',{exact:true}).fill('Keep this other note. 保留');await act(b('Close notes'));
  await act(b('Edit Bikes back on the road'));await p.getByLabel('Ends',{exact:true}).fill('12:23');await act(b('Close editor and keep draft'));
  await b('Resume 2 drafts').waitFor();await act(b('Resume draft for Bikes back on the road'));
  await shot(p,size.join('x')+'-before-discard');await act(b('Discard'));await b('Resume 1 draft').waitFor();
  await p.close();const next=await c.newPage();await open(next,'/apps/mend/');
  await next.getByRole('button',{name:'Edit Bikes back on the road',exact:true}).click();
  assert.equal(await next.getByLabel('Ends',{exact:true}).inputValue(),'12:30');await next.getByRole('button',{name:'Close editor and keep draft',exact:true}).click();
  await next.getByRole('button',{name:'Resume 1 draft',exact:true}).click();assert.equal(await next.getByLabel('Handover notes',{exact:true}).inputValue(),'Keep this other note. 保留');
  await next.getByRole('button',{name:'Close notes',exact:true}).click();
  await next.locator('summary',{hasText:'Files'}).click();const dl=next.waitForEvent('download');await next.getByRole('button',{name:'Save workspace (.json)',exact:true}).click();const d=await dl;const file=path.join(root,size.join('x')+'.json');await d.saveAs(file);const doc=JSON.parse(fs.readFileSync(file,'utf8'));
  assert.deepEqual(doc.sessionDrafts,[]);assert.deepEqual(doc.noteDrafts,[['s1','Keep this other note. 保留']]);assert.equal(doc.sessions.length,6);assert.equal(doc.sessions.find(s=>s.id==='s3').end,'12:30');
  await shot(next,size.join('x')+'-after-discard');results.push({size,passed:true,otherDraftPreserved:true,originalEnd:'12:30',download:path.basename(file)});await c.close();
 }
 out('result.json',{rev,results});console.log(results);
});
