const {run}=require('./observe.cjs');
const {p,root,fs}=require('./runner.cjs');
const {sleep}=require('./actions.cjs');
run('receive',async({start,alias,w})=>{
 const edited=p.resolve(__dirname,process.argv[3]||'e1',alias,String(w),'source');
 for(const side of ['Front','Back']){
  const file=p.join(edited,'08-reopened-'+side+'.json');
  if(process.env.WAIT)for(let i=0;i<48&&!fs.existsSync(file);i++)await sleep(1000);
  if(!fs.existsSync(file))throw Error('Missing source file '+file);
  let a=await start('print-'+side);await a.load(file);await a.mark('09-received');await a.print(side);
  a=await start('pdf-'+side);await a.load(file);await a.mark('09-received');await a.pdf(side);
  a=await start('continue-'+side);await a.load(file);await a.state('09-untouched');
  await a.value('x',side==='Front'?64.25:20.25);await a.state('10-edit');await a.undo();await a.state('10-undo');
  await a.click('#save');await a.reload();await a.state('10-saved');await a.svg(side)
 }
}).catch(e=>{console.error(e);process.exit(1)})
