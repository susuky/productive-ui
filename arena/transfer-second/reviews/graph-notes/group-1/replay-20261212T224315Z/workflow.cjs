const {fs,path,dump,design,access,dot,labeled,source,wait,boot,ui,snap,sizes,aliases,expectedEdges,expectedNodes,detail,parse,describe,journal,batch}=require('./audit-tools.cjs');
const folder=process.env.GDIR||'workflow';
batch(async(open,alias)=>{
 let x=await open(alias,sizes[0]),dir=folder+'/'+alias,j=journal(dir,x),u=ui(x),y,z;
 try{
  await u.editDOT(dot);await j.step('01-dot');await u.choose('review_design');
  await j.step('02-design');await u.choose('review_access');await j.step('02-access');await u.choose('review_design');
  if(alias==='Q27'||alias==='Q22'){const l=x.role('combobox','Trace distance');await l.focus();await x.p.keyboard.press('End');await x.p.keyboard.press('Enter');await wait(350)}
  await j.step('03-direct');
  for(let i=1;i<=2;i++){
   await x.act(u.btn(/^Print queue/).last());await wait(370);await j.step('03-queue-'+i);
   const designRow=u.btn(/^Review(?![ ·,]+(?:Access.*|review_access))/).last();
   await x.act(designRow);await wait(350);await j.step('03-return-'+i);
  }
  await u.choose('review_design');await u.write(design+' [draft]');await j.step('04-draft');await u.write(design);await j.step('04-design');
  await u.choose('review_access');await u.write(access);await j.step('04-access');
  const file4=await u.save(dir,'04-a');j.record('notes',parse(file4));await x.p.close();
  x=await open(alias,sizes[0],x.ctx);j.move(x);u=ui(x);await u.receive(file4);await j.step('04-reopened-access');await u.choose('review_design');await j.step('04-reopened-design');
  await u.editDOT(source);await j.step('05-renamed');await u.choose('review_access');await j.step('05-access');await u.zoom();await u.zoom();await wait(560);await j.step('07-position');
  const file=await u.save(dir,'07-work');j.record('outbound',parse(file));await x.p.close();
  y=await open(alias,sizes[0],x.ctx);j.move(y);u=ui(y);await u.receive(file);await j.step('07-reopened');
  await u.editDOT('digraph exhibit {\n  draft -> ;\n}');await j.step('07-malformed');await u.editDOT(source);await j.step('07-repaired');
  await u.choose('review_design');await j.step('07-verify-design');await u.choose('review_access');await j.step('07-verify-access');
  const repaired=await u.save(dir,'07-repair');j.record('afterRepair',parse(repaired));
  z=await open(alias,sizes[3]);j.move(z);u=ui(z);await u.receive(file);await wait(2000);await j.step('08-incoming');
  let recv=await u.save(dir,'08-check');j.record('received',parse(recv));
  if(alias==='Q32'){await z.act(u.btn(/^Review review_access/));await wait(320);await j.step('08-centered')}
  await z.act(u.btn(/^Notes 2$/));await wait(350);await j.step('09-choose');
  const click=alias==='Q27'?z.role('dialog').getByRole('button',{name:/Copy review/i}):u.btn(/^Copy review/i).last();await z.act(click);await wait(430);await j.step('09-selected');
  await u.write(design+'\n已確認校樣。');await j.step('09-corrected');
  let corrected=await u.save(dir,'09-continue');j.record('corrected',parse(corrected));console.log(alias,'done',j.records.corrected.selected,j.records.corrected.exactComment,j.records.corrected.access);
 }catch(e){await j.fail(e)}
 finally{await x.ctx.close();await z?.ctx.close()}
})
