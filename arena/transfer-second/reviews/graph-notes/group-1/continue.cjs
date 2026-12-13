const {fs,design,wait,boot,ui,sizes,parse,journal}=require('./audit-tools.cjs');
boot(async open=>{
 let x=await open('Q27',sizes[3]), u=ui(x), dir='workflow-retry/Q27',j=journal(dir,x);
 try{
 const file=JSON.parse(fs.readFileSync('workflow/Q27/results.json')).outbound.file;
 await u.receive(file);await wait(1800);await j.step('08-incoming');await x.act(u.btn(/^Notes 2$/));await wait(370);await j.step('09-choose');
 await x.act(x.role('dialog').getByRole('button',{name:/Copy review/i}));await wait(470);await j.step('09-selected');await u.write(design+'\n已確認校樣。');await j.step('09-corrected');
 const f=await u.save(dir,'09-continue');j.record('corrected',parse(f));console.log(j.records.corrected)
 }catch(e){await j.fail(e)}finally{await x.ctx.close()}
})
