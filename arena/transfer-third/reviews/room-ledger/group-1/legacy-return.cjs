const {boot,open,order,sizes,snap,record,write,settle,fs,path}=require('./ui.cjs')
const {push,receive,log}=require('./act.cjs')
let dir='legacy-return';fs.mkdirSync(dir,{recursive:true})
boot(async b=>{for(let id of order)for(let stage of ['received','undo']){
 let p=await open(b,id,sizes[0]);p.logdir=dir;p.stage=stage
 try{
 let f=path.resolve('acceptance/'+id+'-1440x900-original-'+stage+'-export.json')
 await receive(p,f);await snap(p,dir,stage)
 let [d]=await Promise.all([p.waitForEvent('download'),push(p,'匯出')]);let fn=dir+'/'+id+'-'+stage+'-export.json';await d.saveAs(fn);let data=JSON.parse(fs.readFileSync(fn,'utf8'));log(p,'download',{file:fn,suggested:d.suggestedFilename()});console.log(id,stage,data.selectedId,data.rooms[13].status,data.undo?.id)
 }catch(e){record(dir+'/attempts.jsonl',{id,stage,error:e.message});console.log(id,e.message)}finally{await p.context().close()}
}})
