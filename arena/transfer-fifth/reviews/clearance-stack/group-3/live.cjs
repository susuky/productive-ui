const {base,fs,path,codes,dims,launch,open}=require('./tools.cjs');
(async()=>{const br=await launch();try{
for(const a of codes)for(const [w,h] of dims){
 const dir=path.join(__dirname,process.argv[2]||'live-'+Date.now(),a+'-'+w);fs.mkdirSync(dir,{recursive:true});
 const {ctx,p,errors,click,load,field,state}=await open(br,a,w,h);
 const snap=async n=>{const st=await state();fs.writeFileSync(path.join(dir,n+'.json'),JSON.stringify(st,null,2));await p.screenshot({path:path.join(dir,n+'.png')});console.log(a,w,n,st.w,st.fullWidth,st.focus,st.scrollY,st.text.split('\n').slice(0,11).join(' '))};
 try {
   await snap('fresh');
   const src=path.join(base,'visual',a,w+'x'+h);await load(path.join(src,fs.readdirSync(src).find(n=>n.startsWith('actual-'))));
   await p.waitForTimeout(620);await snap('received');
   const f=await field('w-32');await click(f);await f.fill('255');await p.waitForTimeout(580);await snap('next');
 }catch(e){console.log(e.message.slice(0,420));fs.writeFileSync(path.join(dir,'issue.txt'),e.stack);await snap('issue')}
 finally{await ctx.close()}
}
}finally{await br.close()}})()

