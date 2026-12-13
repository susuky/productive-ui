const {boot,open,order,sizes,snap,record,write,settle,fs,path,seed,fixture,note}=require('./ui.cjs')
const {push,role,receive,edit,log}=require('./act.cjs')
const dir=process.argv[2]||'work'
fs.mkdirSync(dir,{recursive:true})
const out=(p,name)=>dir+'/'+p.target+'-'+p.size+'-'+name
const assigned=(p,id,stage)=>Object.assign(p,{target:id,stage,logdir:dir})
async function photo(p,name){p.stage=name;let prefix=await snap(p,dir,name);log(p,'snapshot',{prefix});return prefix}
async function download(p,name){p.stage=name;let file=out(p,name+'.json');let [d]=await Promise.all([p.waitForEvent('download'),push(p,'匯出')]);await d.saveAs(file);let data=JSON.parse(fs.readFileSync(file,'utf8'));log(p,'download',{file,suggested:d.suggestedFilename(),rooms:data.rooms.length,filters:data.filters,selectedId:data.selectedId,selected:data.rooms.find(r=>r.id===data.selectedId),undo:data.undo});return path.resolve(file)}
async function fail(p,e){let msg={alias:p.target,id:p.id,size:p.size,stage:p.stage,error:e.message};try{msg.prefix=await snap(p,dir,'failure-'+p.stage)}catch{}record(dir+'/attempts.jsonl',msg);console.log('adapter?',p.target,p.size,p.stage,e.message.slice(0,150))}
async function desktop(b,id){
 let p=assigned(await open(b,id,sizes[0]),id,'desktop-import')
 try{
 await receive(p);await photo(p,'desktop-import');await download(p,'original-export');await push(p,/^復原/);await photo(p,'imported-undo');await download(p,'imported-undo-export')
 p.stage='reimport';await receive(p);await edit(p);await photo(p,'saved');await download(p,'saved-export')
 await push(p,/^復原/);await photo(p,'undone');await download(p,'undone-export')
 await edit(p);await photo(p,'resaved')
 let context=p.context(),url=p.url();await p.close();p=assigned(await context.newPage(),id,'reopen');p.setDefaultTimeout(2700);p.phone=false;p.size='1440x900';p.id=id;p.on('dialog',async dialog=>{log(p,'dialog',{message:dialog.message()});await dialog.accept()});await p.goto(url);await photo(p,'reopened')
 let file=await download(p,'to-phone');await push(p,/^復原/);await photo(p,'reopened-undo');await download(p,'reopened-undo-export');console.log(id,'desktop ok');return file
 }catch(e){await fail(p,e)}finally{await p.context().close()}
}
async function phone(b,id,size,file){
 let p=assigned(await open(b,id,size),id,'received-first')
 try{
 await receive(p,file);await photo(p,'received-first')
 await push(p,/^復原/);await photo(p,'phone-undo');await download(p,'phone-undo-export')
 p.stage='phone-lounge';await edit(p,'完成','已補杯子');await photo(p,'phone-lounge')
 await push(p,/^上一間/);await photo(p,'phone-306');await edit(p,'完成','門窗正常');await photo(p,'phone-306-saved')
 let phoneFile=await download(p,'to-desktop');console.log(id,p.size,'phone ok');return phoneFile
 }catch(e){await fail(p,e)}finally{await p.context().close()}
}
async function desktopReturn(b,id,size,file){
 let label='return-'+size.join('x'),p=assigned(await open(b,id,sizes[0]),id,label)
 try{await receive(p,file);await photo(p,label);await download(p,label+'-export');await push(p,/^復原/);await photo(p,label+'-undo');await download(p,label+'-undo-export');console.log(id,label,'ok')}
 catch(e){await fail(p,e)}finally{await p.context().close()}
}
boot(async b=>{for(let id of ['V15','V34']){let file=await desktop(b,id);if(!file)continue;for(let size of sizes.slice(1)){let phoneFile=await phone(b,id,size,file);if(phoneFile)await desktopReturn(b,id,size,phoneFile)}}})
