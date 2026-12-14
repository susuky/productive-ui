const {run,path,fs,write,aliases,sizes,sleep}=require('./desk.cjs');
const ui=require('./actions.cjs');
const {original,trigger,action}=ui;
const settling=3900;
async function shoot(make,id,size,env){
 const dir=path.join('visual',id,size.join('x'));fs.mkdirSync(dir,{recursive:true});
 const ops=ui[id],steps=[],contexts=[],mode=process.env.OUT;
 const start=async role=>{
  const x=await make(id,size,dir,role);
  x.p.on('dialog',async d=>{x.log.push(['dialog',d.message(),'accept']);await d.accept()});
  contexts.push(x);return x
 }
 let s=await start('sender');const rec={alias:id,...await s.obs(),started:new Date().toISOString(),settlingMs:settling,steps};
 const save=()=>{rec.sessions=contexts.map(c=>({role:c.session,blocked:c.blocked,errors:c.errors}));write(dir+'/observed.json',rec)};
 try{
  for(let n=1;n<=4;n++){
   const from=contexts.flatMap(x=>x.log).length;
   let err;
   try{
    if(n===1)await ops.load(s,original);
    if(n===2){await ops.go(s);await ops.go(s)}
    if(n===3){await ops.edit(s,'LX 3',{Trigger:trigger,Action:action});await ops.edit(s,'LX 3.5',{},6);await ops.pick(s,'LX 3')}
    if(n===4){await ops.go(s);const file=await ops.download(s,'handoff.json');s=await start('receiver');await ops.load(s,file);await ops.go(s)}
   }catch(e){err=e.message.replace(/\x1b\[[0-9;]+m/g,'').slice(0,800)}
   await sleep(settling);
   const screen=err?'first-blocked':'step-'+n;
   await s.shot(screen);
   const text=(await s.body()).slice(0,460);
   steps.push({step:n,status:err?'blocked':'observed',actions:contexts.flatMap(x=>x.log).slice(from),screenshot:screen+'.png',reason:err??null,visibleText:text,...await s.obs(),at:new Date().toISOString()});save();
   console.log(id,size[0],n,err||'',text.slice(0,210).replaceAll('\n',' '));
   if(err){
    await s.read(1300);console.log((await s.p.locator('body').ariaSnapshot()).slice(-700));
    while(steps.length<4)steps.push({step:steps.length+1,status:'blocked',actions:[],screenshot:null,reason:'Unable to complete step '+n});save();break;
   }
  }
 }finally{for(const x of contexts)await x.ctx.close()}
}
run(async ({make,env})=>{
 fs.mkdirSync('visual',{recursive:true});write('visual/environment.json',env);
 const which=process.argv[2]?[process.argv[2]]:aliases;
 for(const id of which)await Promise.all(sizes.filter(a=>!process.argv[3]||a[0]==process.argv[3]).map(x=>shoot(make,id,x,env)));
})

