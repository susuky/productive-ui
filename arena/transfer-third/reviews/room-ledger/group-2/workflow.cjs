const {fs,path,aliases,sizes,fixture,original,url,save,run,settle,open,snap}=require('./common.cjs')
const {tb,btn,note,mobile,watch,tab,hit,load,edit,capture}=require('./actions.cjs')
const {isDeepStrictEqual:eq}=require('node:util')
const http=require('node:http')
const desk=sizes[0], phones=sizes.slice(1)
const base=original.rooms.at(-1)
const expectation=(changes,selectedId,undo)=>{
 const v=structuredClone(original)
 for(const [id,[status,note]] of Object.entries(changes))Object.assign(v.rooms.find(r=>r.id===id),{status,note})
 v.selectedId=selectedId;v.undo=undo;return v
}
const changed=expectation({'f3-lounge':['待修',note]},'f3-lounge',{id:base.id,status:base.status,note:base.note})
const completed=expectation({'f3-lounge':['完成','已補杯子']},'f3-lounge',changed.undo)
const returned=expectation({'f3-lounge':['完成','已補杯子'],'f3-306':['完成','門窗正常']},'f3-306',{id:'f3-306',status:'待檢',note:''})
const undone=expectation({'f3-lounge':['完成','已補杯子']},'f3-306',null)
const importedUndo=expectation({'f3-303':['待檢','補水']},'f3-303',null)
const clean=expectation({},'f3-lounge',null)
const rev=process.env.REPLAY||''
const output=rev?path.resolve('replays',rev):__dirname
if(!output.startsWith(__dirname))throw Error('output')
const eRoot=path.join(output,'evidence'),dRoot=path.join(output,'downloads')
function recPath(x){return path.relative(output,x)}
const roomBtn=(p,which)=>btn(p,new RegExp('^選取 '+which+'( |$)'))
async function screen(p,tag){
 const file=path.join(p.ev,tag)
 await capture(p,file)
 const s=fs.readFileSync(file+'.txt','utf8')
 const header=s.match(/heading "([23]F (?:[23]0[1-6]|交誼廳))"/)?.[1]
 const editable=await tb(p).count()
 const note=editable?await tb(p).inputValue():null
 const current=s.match(/radio "(.+?)" \[checked\]/)?.[1]??s.split('combobox "巡檢狀態"')[1]?.match(/option "(.*?)" \[selected\]/)?.[1]
 const choices=[...s.matchAll(/button "選取 ([23]F (?:[23]0[1-6]|交誼廳))/g)].map(x=>x[1])
 const result={screen:recPath(file+'.png'),header,current,note,choices,save:await btn(p,'儲存').isEnabled().catch(()=>false)}
 p.results.views[tag]=result
 return result
}
async function download(p,tag,expected){
 const wait=p.waitForEvent('download',{timeout:5200}).catch(()=>null)
 await hit(p,'匯出')
 const d=await wait;if(!d)throw Error('Missing download: '+tag)
 const file=path.join(p.down,tag+'.json')
 await d.saveAs(file)
 const data=JSON.parse(fs.readFileSync(file,'utf8'))
 const fields=Object.fromEntries(['format','rooms','filters','selectedId','undo'].map(k=>[k,eq(data[k],expected[k])]))
 const result={path:recPath(file),suggested:d.suggestedFilename(),exact:eq(data,expected),fields,orderedIds:eq(data.rooms.map(r=>r.id),expected.rooms.map(r=>r.id)),roomDifferences:data.rooms.filter((r,i)=>!eq(r,expected.rooms[i])).map(r=>r.id),filters:data.filters,selectedId:data.selectedId,undo:data.undo}
 p.results.files[tag]=result
 if(!result.exact)console.log('data difference vs comparison',tag,result.fields,data.filters,data.selectedId,data.undo,result.roomDifferences)
 return file
}
async function undo(p,tag){await hit(p,/^復原/);await settle(p);return screen(p,tag)}
async function choose(p,roleName,num){
 const box=p.getByRole('combobox',{name:roleName})
 await tab(p,box)
 p.log.push(['select',roleName.toString(),num])
 await p.keyboard.press('Home')
 for(let i=0;i<num;i++)await p.keyboard.press('ArrowDown')
 await p.keyboard.press('Enter');await p.waitForTimeout(125)
}
async function filter(p,a,level,status){
 await choose(p,'樓層',level==='2F'?1:2)
 if(a==='V36')await hit(p,btn(p,status))
 else await choose(p,/^狀態/,['全部','待檢','待修'].indexOf(status))
 await settle(p)
}
async function upgrade(b,a,use){
 let folder='original'
 const server=http.createServer((req,res)=>{
  const root=path.resolve('../../',folder)
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
  const file=path.resolve(root,'.'+pathname)
  if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
  const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'}[path.extname(file)]||'application/octet-stream'
  res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'})
  fs.createReadStream(file).pipe(res)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 try{
  const entry='http://127.0.0.1:'+server.address().port+'/index.html'
  const c=await b.newContext({viewport:{width:1440,height:900},locale:'zh-TW'})
  try{
   let p=use(await c.newPage(),'upgrade-original')
   await p.goto(entry);await settle(p);await load(p);await screen(p,'upgrade-original')
   await download(p,'upgrade-original',original)
   await p.close()
   folder=a;p=use(await c.newPage(),'upgrade')
   await p.goto(entry);await settle(p);await screen(p,'upgrade')
   await download(p,'upgrade',original)
  }finally{await c.close()}
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r))}
}
async function desktop(b,a,use){
 let p=use(await open(b,a,desk),'desktop')
 await load(p)
 await download(p,'input',original)
 await undo(p,'import-undo');await download(p,'import-undo',importedUndo)
 await load(p)
 const f2={...original,filters:{floor:'2F',status:'待修'},selectedId:'f2-lounge'}
 const f3={...original,filters:{floor:'3F',status:'待檢'}}
 await filter(p,a,'2F','待修')
 await hit(p,roomBtn(p,'2F 交誼廳'));await settle(p);await screen(p,'filtered2')
 await download(p,'filtered2',f2)
 await filter(p,a,'3F','待檢')
 await hit(p,roomBtn(p,'3F 交誼廳'));await settle(p);await screen(p,'filtered3')
 await download(p,'filtered3',f3)
 await filter(p,a,'3F','全部');await hit(p,roomBtn(p,'3F 交誼廳'));await settle(p)
 await edit(p,'待修',note);await screen(p,'changed')
 await download(p,'changed',changed)
 await undo(p,'changed-undo');await download(p,'changed-undo',clean)
 await edit(p,'待修',note)
 const c=p.context();await p.close()
 p=use(await c.newPage(),'reopen');await p.goto(url(a));await settle(p)
 await screen(p,'reopen');const handoff=await download(p,'handoff',changed)
 await undo(p,'reopen-undo');await download(p,'reopen-undo',clean)
 await c.close()
 p=use(await open(b,'original',desk),'original')
 await load(p,handoff);await screen(p,'original-received');await download(p,'original-received',changed)
 await undo(p,'original-undo');await download(p,'original-undo',clean)
 await p.context().close()
 return handoff
}
async function phone(b,a,use,size,handoff){
 const k=size.join('x')+'-'
 let p=use(await open(b,a,size),k+'phone')
 await load(p,handoff)
 await screen(p,k+'received-first')
 await undo(p,k+'phone-undo');await download(p,k+'phone-undo',clean)
 await edit(p,'完成','已補杯子');await screen(p,k+'lounge')
 await download(p,k+'lounge',completed)
 const target=roomBtn(p,'3F 306')
 if(await target.count())await hit(p,target)
 else await hit(p,'上一間')
 await settle(p)
 const v=await screen(p,k+'selected')
 if(v.header!=='3F 306')throw Error('unexpected next selection: '+v.header)
 await edit(p,'完成','門窗正常')
 await screen(p,k+'306')
 const back=await download(p,k+'back',returned)
 await p.context().close()
 p=use(await open(b,a,desk),k+'desktop')
 await load(p,back)
 await screen(p,k+'desktop');await download(p,k+'desktop',returned)
 await undo(p,k+'desktop-undo');await download(p,k+'desktop-undo',undone)
 await p.context().close()
}
run(async b=>{
 for(const a of aliases){
  if(process.env.ALIAS&&a!==process.env.ALIAS)continue
  const ev=path.join(eRoot,a),down=path.join(dRoot,a)
  fs.mkdirSync(ev,{recursive:true});fs.mkdirSync(down,{recursive:true})
  const record=path.join(ev,'record.json')
  let results=fs.existsSync(record)?JSON.parse(fs.readFileSync(record,'utf8')):{alias:a,views:{},files:{},events:{},done:[],errors:[]}
  let current
  function use(p,phase){
   watch(p);p.setDefaultTimeout(2900)
   results.events[phase]=p.log
   p.results=results;p.ev=ev;p.down=down;current=p
   return p
  }
  async function doStage(stage,fn){
   if(results.done.includes(stage))return true
   console.log(a,stage,'begin')
   try{await fn();results.done.push(stage);console.log(a,stage,'complete');return true}
   catch(e){
    const when=Date.now(),dest=path.join(output,'attempts',a+'-'+stage+'-'+when)
    fs.mkdirSync(path.dirname(dest),{recursive:true})
    if(current&&!current.isClosed())await capture(current,dest).catch(()=>{})
    results.errors.push({stage,when,error:e.stack});save(dest+'.json',results)
    console.log(a,stage,'failure',e.message.slice(0,300));return false
   }finally{for(const c of b.contexts())await c.close();save(record,results)}
  }
  if(process.env.PHASE!=='phones'){
   await doStage('upgrade',()=>upgrade(b,a,use))
   await doStage('desktop',()=>desktop(b,a,use))
  }
  if(process.env.PHASE!=='desktop'&&results.done.includes('desktop')){
   for(const size of phones){
    const ok=await doStage(size.join('x'),()=>phone(b,a,use,size,path.join(down,'handoff.json')))
    if(!ok)break
   }
  }
 }
})
