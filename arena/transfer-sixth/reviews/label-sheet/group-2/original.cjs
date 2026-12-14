const {session}=require('./observe.cjs');
const {launch,sizes,fs,p}=require('./runner.cjs');
(async()=>{
 const b=await launch(),dest=p.resolve(__dirname,process.argv[2]||'original-'+Date.now());fs.mkdirSync(dest);
 for(const [w,h] of sizes)for(const side of ['Front','Back'])for(const mode of ['print','pdf']){
  const file=p.resolve(__dirname,process.argv[3]||'e1','Y29',String(w),'source','08-reopened-'+side+'.json');
  const a=await session(b,'original/product',w,h,p.join(dest,String(w),mode+'-'+side));
  try{await a.open();await a.load(file);await a.go(side);await a.click(a.page.locator('#list button').filter({hasText:side==='Front'?'Stage':'2027-05-11'}));await a.mark('selected');
   if(mode==='print'){await a.print(side,true);await a.svg(side)}else await a.pdf(side);
   console.log('END',w,side,mode)
  }catch(e){console.error('ERROR',w,side,mode,e);await a.failure(e)}
  finally{await a.close()}
 }await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
