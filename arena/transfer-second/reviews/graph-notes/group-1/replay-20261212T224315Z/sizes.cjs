const {fs,path,dump,design,access,dot,labeled,source,wait,boot,ui,snap,sizes,aliases,expectedEdges,expectedNodes,detail,parse,describe,journal,batch}=require('./audit-tools.cjs');
const folder=process.env.GDIR||'matrix';
batch(async(open,alias)=>{
 for(let s of sizes){
  let x=await open(alias,s), dir=folder+'/'+x.id, j=journal(dir,x),u=ui(x),z;
  try{
   await j.step('a-initial',false);
   if(alias==='Q12')await x.act(u.btn('Review review_design'));else await u.choose('review_design');
   await wait(315);await j.step('b-inspect');await u.write(design);await wait(560);let edited=await j.step('c-saved');
   const file=await u.save(dir,'d-send');j.record('sent',parse(file));await x.ctx.close();
   z=await open(alias,s);j.move(z);u=ui(z);await u.receive(file);const received=await j.step('e-received');await u.write(design+' ✓');await wait(560);let changed=await j.step('f-changed');
   if(x.mobile){
    await z.act(u.btn(/^(Toggle DOT editor|DOT)$/));await wait(550);await j.step('g-editor');
    let locator=z.p.locator('#editor');j.record('editor',{visible:await locator.isVisible(),box:await locator.boundingBox(),screen:s,lines:await locator.locator('.ace_line').count()});
   }
   console.log(x.id,'saved',edited.exactDesign,'received',received.exactDesign,'changed',changed.note===design+' ✓','editor',j.records.editor?.visible)
  }catch(e){await j.fail(e)}
  finally{await x.ctx.close();await z?.ctx.close()}
 }
})
