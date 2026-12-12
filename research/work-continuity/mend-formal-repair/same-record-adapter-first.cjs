const {fs,path,run,options,open,shot,out}=require('./common.cjs');
run('same-record',async({browser,root})=>{
 const c=await browser.newContext(options([390,844]));const a=await c.newPage(),b=await c.newPage();
 for(const p of [a,b]){p.setDefaultTimeout(5000);await open(p,'/apps/mend/')}
 const press=(p,name)=>p.getByRole('button',{name,exact:true}).tap();
 await press(a,'Notes for Bikes back on the road');await press(a,'Edit notes for Bikes back on the road');
 await a.getByLabel('Handover notes',{exact:true}).fill('Keep the blue pump. 新便箋');
 await press(b,'Edit Bikes back on the road');await b.getByLabel('Ends',{exact:true}).fill('12:23');
 await press(a,'Save note');await press(b,'Save');
 const third=await c.newPage();await open(third,'/apps/mend/');await third.locator('summary[aria-label="Files"]').tap();
 const [d]=await Promise.all([third.waitForEvent('download'),press(third,'Save workspace (.json)')]);await d.saveAs(path.join(root,'saved.json'));
 const value=JSON.parse(fs.readFileSync(path.join(root,'saved.json'))),record=value.sessions.find(s=>s.id==='s3');
 out('result.json',{expected:{notes:'Keep the blue pump. 新便箋',end:'12:23'},actual:record,passed:record.notes==='Keep the blue pump. 新便箋'&&record.end==='12:23',historyLength:value.history.length});
 await shot(third,'after');await c.close();
});
