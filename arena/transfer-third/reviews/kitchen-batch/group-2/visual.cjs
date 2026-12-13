const {fs,path,out,entries,sizes,session,shot,prepare,write,aria}=require('./ui.cjs')
session(async fresh=>{
 for(const {alias:a} of entries)for(const dim of sizes){
  const name='visual/'+a+'-'+dim.join('x')
  if(process.env.RETRY && fs.existsSync(path.join(out,name+'-active.png')))continue
  const p=await fresh(a,dim)
  try{
   await shot(p,name+'-initial')
   await prepare(p,a,name)
   await shot(p,name+'-active')
   console.log(name,(await aria(p)).split('\n').filter(l=>l.includes('蔥花蛋拌飯')&&/pressed|spinbutton|heading/.test(l)).join(' '))
  }catch(e){
   const first='adapters/'+a+'-'+dim.join('x')+'-'+Date.now()
   await shot(p,first)
   write(first+'.log',e.stack)
   console.log(first,e.message.slice(0,240))
  }finally{await p.context().close()}
 }
})
