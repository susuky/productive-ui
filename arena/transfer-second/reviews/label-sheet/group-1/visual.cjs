const{make,shot,names,ports,write}=require('./base.cjs');
const {shortEdit}=require('./operate.cjs');
const stage=process.argv[2]||'visual';
make(async open=>{for(const a of names)for(const v of ports){
 const id=a+'-'+v.join('x');if(process.argv[3]&&!new RegExp(process.argv[3]).test(id))continue;
 const dir=stage+'/'+id;const s=await open(a,v);s.log=dir+'/route.json';
 try{
 await shot(s.p,dir+'/start');await shortEdit(s,dir);await shot(s.p,dir+'/edited');console.log(id,'ok');
 }catch(e){console.log(id,e.message.slice(0,170));write(dir+'/issue.txt',e.stack);await shot(s.p,dir+'/failure')}
 finally{await s.ctx.close()}
}})
