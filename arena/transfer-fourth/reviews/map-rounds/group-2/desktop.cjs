const {run,aliases,sizes,sample,sleep,say,T,R,snap,ui,fs,path}=require('./common.cjs')
const {btn,go,load,short,input,record,swipe,geom,edit,toggle,type,save}=require('./actions.cjs')
const {ready,isEdit,done,exp,add,erase,choose,zone,relaunch,phoneEdit}=require('./flow.cjs')
const {measure,dump,inspect,layer,drag,plus,minus,home,probe}=require('./meter.cjs')
const source=JSON.parse(fs.readFileSync(sample))
async function cancel(p){
 let l=btn(p,'取消')
 if(await l.count())await go(p,l)
 else await go(p,'取消編輯')
 await sleep(260)
}
async function read(p){
 if(!(await isEdit(p)))return null
 let f={};for(let [n,k] of [['名稱','name'],['X','x'],['Y','y'],['備註','note']])f[k]=await input(p,n).inputValue()
 f.done=await p.getByRole('checkbox',{name:/^(已完成|標記完成)$/}).isChecked()
 f.x=Number(f.x);f.y=Number(f.y)
 return f
}
async function access(p,a,s){
 if(await isEdit(p))await cancel(p)
 let output=[]
 for(let method of ['marker','list']){
  for(let pt of source.points.slice(0,4)){
   let r={method,id:pt.id}
   if(method==='marker'){
    await home(p)
    let m=await measure(p),pin=m.pins.find(pin=>pin.x===pt.x&&pin.y===pt.y)
    r.pin=pin
    if(!pin.hit){
      record(p,{action:'covered-marker',pin})
      await plus(p);m=await measure(p);pin=m.pins.find(pin=>pin.x===pt.x&&pin.y===pt.y);r.afterZoom=pin
    }
    await p.mouse.click(...pin.center);await sleep(450)
   }else{
    await choose(p,a,new RegExp(pt.note.split('\n')[0]))
   }
   r.sourceSelection=(await measure(p)).selected
   if(a==='V01'&&await btn(p,'編輯').count())await go(p,'編輯')
   r.fields=await read(p)
   await ready(p,s+'-03-'+method+'-'+pt.id)
   output.push(r);dump(s+'-03-records.json',output)
   if(await isEdit(p))await cancel(p)
  }
 }
}
async function start({open},a,dir){
 let p=await open(a),s=dir+'/'+a
 fs.mkdirSync(dir,{recursive:true})
 p.log=s+'-work.jsonl'
 let step=2
 try{
  await load(p)
  await inspect(p,s+'-02-received-first');await exp(p,s+'-02')
  step=3;await access(p,a,s);await exp(p,s+'-03')
  step=4
  await choose(p,a,/共用展示架/)
  if(a==='V01')await go(p,'編輯')
  await type(p,'名稱','A-12 接線');await type(p,'備註','已固定, 留 2 條\n線槽 🌿');await toggle(p,true)
  await save(p);await inspect(p,s+'-04');await exp(p,s+'-04')
  step=5;await edit(p,a);await type(p,'X','365.625');await type(p,'Y','435.375');await save(p)
  await inspect(p,s+'-05');await exp(p,s+'-05')
  step=6;await add(p,a,s+'-06');await inspect(p,s+'-06',false);await exp(p,s+'-06')
  step=7;await choose(p,a,/東側讀卡機/);await go(p,'刪除');await inspect(p,s+'-07-deleted')
  await exp(p,s+'-07-deleted')
  await go(p,btn(p,/^復原/).first());await sleep(310)
  await inspect(p,s+'-07-restored');await exp(p,s+'-07-restored')
  if(await isEdit(p))await done(p)
  step=8;await exp(p,s+'-08','CSV')
  step=9;await layer(p,'分區圖');await plus(p);await drag(p)
  await inspect(p,s+'-09-panned',false)
  await choose(p,a,/已固定/)
  if(await isEdit(p))await done(p)
  await inspect(p,s+'-09-settled');await exp(p,s+'-09-before')
  await p.reload();await sleep(680)
  await inspect(p,s+'-09-reload');await exp(p,s+'-09-handoff')
  say('complete',a)
 }catch(e){say('FAIL',a,step,e.stack);await ready(p,s+'-fail-'+step)}
 await p.context().close()
}
run(async({open})=>{let args=process.argv.slice(3)
 await Promise.all((args.length?args:aliases).map(a=>start({open},a,process.argv[2]||'verify')))
}).catch(e=>{console.error(e);process.exitCode=1})
