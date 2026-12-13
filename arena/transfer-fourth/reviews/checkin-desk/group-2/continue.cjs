const {desktop}=require('./flow.cjs')
module.exports=async desktops=>{
for(const u of desktops){
 u.url=u.p.url()
 try{console.log('Desktop done',u.a,await desktop(u))}
 catch(e){if(!u.p.isClosed())await u.err(e);else console.log(u.dir,e.stack)}
 finally{await u.ctx.close()}
}
}
