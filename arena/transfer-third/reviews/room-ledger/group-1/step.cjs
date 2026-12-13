const {boot,open,order,sizes,snap,record,write,settle,fs,path}=require('./ui.cjs')
const {push,role,receive,edit,log,status}=require('./act.cjs')
let dir='steps';fs.mkdirSync(dir,{recursive:true})
boot(async b=>{for(let id of order){
 let p=await open(b,id,sizes[4]);p.logdir=dir;p.stage='save-next';let wd=['V15','V34'].includes(id)?'work-repaired':'work'
 try{
 await receive(p,path.resolve(wd+'/'+id+'-1440x900-to-phone.json'))
 await snap(p,dir,'received-first')
 await push(p,/^上一間/);await status(p,'完成');await role(p,'textbox','備註').tap();await p.keyboard.insertText('門窗正常');await snap(p,dir,'before-next')
 if(id==='V12')await push(p,'儲存並前往下一間')
 else {await push(p,'儲存');await push(p,/^下一間/)}
 await snap(p,dir,'after-next')
 let [d]=await Promise.all([p.waitForEvent('download'),push(p,'匯出')]);let fn=dir+'/'+id+'-after-next.json';await d.saveAs(fn);let data=JSON.parse(fs.readFileSync(fn,'utf8'));console.log(id,data.selectedId,data.rooms[12],data.undo)
 }catch(e){record(dir+'/attempts.jsonl',{id,error:e.message});console.log(id,e.message)}finally{await p.context().close()}
}})
