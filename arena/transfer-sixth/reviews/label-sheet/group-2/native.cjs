const {fs,p,root,aliases,sizes,launch,write}=require('./runner.cjs');
const {make}=require('./actions.cjs');
(async()=>{
 const b=await launch(),dest=p.resolve(__dirname,process.argv[2]||'visual-'+Date.now());fs.mkdirSync(dest);
 for(const alias of aliases)for(const [w,h] of sizes){
  const folder=p.join(dest,alias,String(w));
  let a=await make(b,alias,w,h,p.join(folder,'source'));
  try{
   await a.open();await a.snap('01-sample');await a.load(p.join(root,'visual-inputs/label-project.json'));await a.go('Front');await a.snap('02-project');
   await a.pick('2027-05-10');await a.value('x',90,true);await a.snap('03-pending-x');await a.tab();await a.pick('Stage');await a.value('rotation',35);await a.value('width',44.5);await a.value('height',23.25);await a.click('#save');await a.snap('04-current-work');
   await a.go('Back');await a.pick('2027-05-11');await a.click('#save');const file=await a.dl('export','project.json');await a.close();
   a=await make(b,alias,w,h,p.join(folder,'receiver'));await a.open();await a.load(file);await a.snap('05-receiver');
   console.log(alias,w,'done');
  }catch(e){console.error(alias,w,e.stack);await a.failure(e)}finally{await a.close()}
 } await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
