const {fs,aliases,sizes,boot,wait,access}=require('./common.cjs'),{ui}=require('./interactions.cjs');
boot(async open=>{for(const alias of aliases){
 const folder='first/work/'+alias, x=await open(alias,sizes[0]),u=ui(x),f=folder+'/'+fs.readdirSync(folder).find(s=>s.startsWith('07-')&&s.endsWith('.json'));
 try{
  await u.receive(f);await x.p.reload();await wait(1150);await x.photo(folder+'/23-reload');
  console.log(alias,'reload',await u.summary());
  if(alias==='Q32'){const y=await open(alias,sizes[3]),v=ui(y);await v.receive(f);await y.act(v.btn(/^Review review_access/));await wait(480);await y.photo(folder+'/24-recenter');console.log(alias,'recenter',await v.summary());await y.ctx.close()}
 }catch(e){console.log(String(e).slice(0,200))}
 await x.ctx.close()
}})
