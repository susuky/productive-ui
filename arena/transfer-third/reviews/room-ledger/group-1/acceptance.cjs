const {boot,open,order,sizes,snap,record,write,settle,fs,path,seed,fixture,note}=require('./ui.cjs')
const {push,role,receive,edit,log}=require('./act.cjs')
const dir=process.argv[2]||'acceptance';fs.mkdirSync(dir,{recursive:true});
const file=(p,name)=>dir+'/'+p.target+'-'+p.size+'-'+name+'.json'
const assigned=(p,id,stage)=>Object.assign(p,{target:id,stage,logdir:dir})
async function photo(p,name){p.stage=name;let prefix=await snap(p,dir,p.target===p.id?name:p.target+'-'+name);log(p,'snapshot',{prefix});return prefix}
async function download(p,name){
 p.stage=name;let out=file(p,name)
 let [d]=await Promise.all([p.waitForEvent('download'),push(p,p.id==='original'?/匯出/:'匯出')])
 await d.saveAs(out);let data=JSON.parse(fs.readFileSync(out,'utf8'));log(p,'download',{out,suggested:d.suggestedFilename(),rooms:data.rooms.length,filters:data.filters,selectedId:data.selectedId,selected:data.rooms.find(r=>r.id===data.selectedId),undo:data.undo});return path.resolve(out)
}
async function fail(p,e){let msg={alias:p.target,id:p.id,size:p.size,stage:p.stage,error:e.message};try{msg.prefix=await snap(p,dir,p.target+'-failure-'+p.stage)}catch{}record(dir+'/attempts.jsonl',msg);console.log('adapter?',p.target,p.size,p.stage,e.message.slice(0,150))}
async function upgrade(b,id){
 let p=assigned(await open(b,id,sizes[0],async page=>await page.addInitScript(seed=>localStorage.setItem('room-ledger/v1',JSON.stringify(seed)),seed)),id,'upgrade')
 try{await photo(p,'upgrade');await download(p,'upgrade-export');console.log(id,'upgrade ok')}
 catch(e){await fail(p,e)}finally{await p.context().close()}
}
async function filter(p,floor,state,name){
 p.stage=name;
 for(let [title,value] of [['樓層',floor],['狀態',state]]){
 let combo=role(p,'combobox',title),options=await combo.getByRole('option').allInnerTexts(),i=options.indexOf(value)
 if(i<0)throw Error('Filter unavailable '+value)
 log(p,'keyboard-filter',{title,value,steps:i});await combo.press('Home');for(let j=0;j<i;j++)await combo.press('ArrowDown');await combo.press('Enter');await settle(p)
 }
 await photo(p,name);await download(p,name+'-export')
 let rows=await p.getByRole('button',{name:/^選取/}).allInnerTexts();log(p,'visible-rooms',{rows});console.log(p.id,name,rows)
}
async function filters(b,id){
 let p=assigned(await open(b,id,sizes[0]),id,'filters')
 try{
 await receive(p)
 await filter(p,'2F','待修','filter-2F')
 await push(p,/^選取 2F 交誼廳/);await photo(p,'lounge-2F');await download(p,'lounge-2F-export')
 await filter(p,'3F','待檢','filter-3F')
 await push(p,/^選取 3F 交誼廳/);await photo(p,'lounge-3F');await download(p,'lounge-3F-export')
 }catch(e){await fail(p,e)}finally{await p.context().close()}
}
async function original(b,id){
 let p=assigned(await open(b,'original',sizes[0]),id,'original-import')
 try{
 let f=path.resolve((['V15','V34'].includes(id)?'work-repaired':'work')+'/'+id+'-1440x900-to-phone.json')
 await receive(p,f)
 await photo(p,'original-received');await download(p,'original-received-export')
 await push(p,/復原/);await photo(p,'original-undo');await download(p,'original-undo-export');console.log(id,'original ok')
 }catch(e){await fail(p,e)}finally{await p.context().close()}
}
boot(async b=>{for(let id of order){await upgrade(b,id);await filters(b,id);await original(b,id)}})
