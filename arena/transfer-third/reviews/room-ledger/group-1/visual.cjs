const {boot,open,order,sizes,snap,record,fs}=require('./ui.cjs'),{receive,edit,role}=require('./act.cjs')
const dir=process.argv[2]||'visual';fs.mkdirSync(dir,{recursive:true});boot(async b=>{for(let id of order)for(let dims of sizes){
 let p=await open(b,id,dims);p.logdir=dir
 try{
 p.stage='initial';await snap(p,dir,'initial');p.stage='import';await receive(p);await snap(p,dir,'imported')
 await role(p,'heading','3F 交誼廳').waitFor()
 p.stage='active';await edit(p);await snap(p,dir,'active');console.log(id,p.size,'OK')
 }catch(e){let output=await snap(p,dir,'failure');record(dir+'/attempts.jsonl',{id,size:p.size,stage:p.stage,message:e.message,output});console.log(id,p.size,p.stage,e.message.slice(0,200));if(process.argv.includes('--pilot'))continue}finally{await p.context().close()}
 if(process.argv.includes('--pilot')&&dims[0]===390)break
}})
