const {fs,path,dump,design,access,dot,labeled,source,wait,boot,ui,snap,sizes,aliases,expectedEdges,expectedNodes,detail,parse,describe,journal,batch}=require('./audit-tools.cjs');
batch(async(open,alias)=>{
 let x=await open(alias,sizes[0]), dir='camera/'+alias, j=journal(dir,x), u=ui(x);
 const f=require('./workflow/'+alias+'/results.json').outbound.file;
 async function check(stage){
  await wait(620);const a=await j.step(stage);const saved=await u.save(dir,stage);const file=parse(saved);j.record(stage+'-file',file);
  console.log(alias,stage,file.view,file.selected,a.nodes.find(n=>n.id==='review_access').box.width)
 }
 try{
  await u.receive(f);await check('fresh');
  await u.zoom();await u.zoom();await check('before');
  const file=j.records['before-file'].file;let same=x.p.url();await x.p.close();
  x=await open(alias,sizes[0],x.ctx,null);j.move(x);u=ui(x);await check('bare');
  await u.receive(file);await check('sameImport');
  await x.p.close();x=await open(alias,sizes[0],x.ctx,same);j.move(x);u=ui(x);await check('sameURL');
  await x.ctx.close();x=await open(alias,sizes[0]);j.move(x);u=ui(x);await u.receive(file);await check('fileClean');
 }catch(e){await j.fail(e)}
 finally{await x.ctx.close()}
})
