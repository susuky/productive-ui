const {run,aliases,sizes,sample,sleep,say,T,R,snap,ui,fs,path}=require('./common.cjs')
const {btn,go,load,short,input,record,geom,swipe,reach,type,toggle,edit,save}=require('./actions.cjs')
const ready=async(p,stem)=>{await snap(p,stem);fs.writeFileSync(stem+'.aria',await ui(p))}
const isEdit=async p=>await input(p,'備註').count()>0
async function done(p){
 if(await isEdit(p)){
  let c=btn(p,/^儲存/)
  if(await c.count()&&await c.first().isEnabled())await save(p)
  else await go(p,/^取消編輯$|^返回巡點清單$/)
  await sleep(240)
 }
}
async function exp(p,stem,kind='JSON'){
 if(await btn(p,'交接').count())await go(p,'交接')
 else await go(p,'匯出')
 let b=btn(p,new RegExp(kind))
 if(!await b.count()){record(p,{action:'download-menu',kind,ui:await ui(p)});throw new Error('No menu for '+kind)}
 let wait=p.waitForEvent('download',{timeout:3200}).catch(()=>null)
 await go(p,b);let d=await wait
 if(!d)throw new Error('Missing download for '+kind)
 fs.mkdirSync(stem,{recursive:true})
 let dst=stem+'/'+d.suggestedFilename()
 await d.saveAs(dst)
 record(p,{action:'native-download',file:dst})
 return path.resolve(dst)
}
async function add(p,a,stem){
 await go(p,'新增巡點')
 await p.mouse.click(a==='V01'||a==='V12'?697:329,567);await sleep(370)
 await ready(p,stem+'-placed')
 for(const [n,v] of [['名稱','備用燈'],['X','180.5'],['Y','150.25'],['備註','晚場使用']])await type(p,n,v)
 await toggle(p,false)
 await save(p);await ready(p,stem+'-added')
}
async function erase(p,a,stem){
 await go(p,/東側讀卡機/);await sleep(320)
 await go(p,'刪除');await ready(p,stem+'-deleted')
 await go(p,btn(p,/^復原/).first());await sleep(310)
 await ready(p,stem+'-undone')
 if(await isEdit(p))await done(p)
}
async function choose(p,a,re){
 let l=btn(p,re)
 if(p.h){
  record(p,{action:'menu-row',target:String(re),before:await geom(l)})
  await reach(p,l)
  if(!(await geom(l)).hit)record(p,{action:'locator-scroll-to-row',row:String(re)})
 }
 await go(p,l);await sleep(385)
}
async function zone(p){
 await R(p,'radio','分區圖').focus();await p.keyboard.press('Space')
 await sleep(310)
 await go(p,/^(Zoom in|放大)$/);await sleep(400)
 let x=p.label.match(/V01|V12/)?843:467
 await p.mouse.move(x,521);await p.mouse.down();await p.mouse.move(x+52,559,{steps:10});await sleep(195);await p.mouse.up();await sleep(530)
}
async function relaunch(p){
 let ctx=p.context(),label=p.label,host=p.host,log=p.log
 await p.close();p=await ctx.newPage()
 p.h=false;p.label=label;p.host=host;p.log=log
 p.setDefaultTimeout(2400);p.on('dialog',async d=>{say('dialog',d.message());await d.accept()})
 await p.goto(host);await sleep(640)
 return p
}
async function phoneEdit(p,a,stem){
 await edit(p,a)
 await ready(p,stem+'-entry')
 await type(p,'備註','已複查，留 1 條\n線槽 🌿')
 await toggle(p,false)
 await ready(p,stem+'-checked')
 await save(p);await ready(p,stem+'-saved')
 await choose(p,a,/補 3 個杯子/)
 await ready(p,stem+'-water')
 if(await isEdit(p))await done(p)
 await choose(p,a,/已複查/)
 await ready(p,stem+'-returned')
 if(await isEdit(p))await done(p)
}
module.exports={ready,isEdit,done,exp,add,erase,choose,zone,relaunch,phoneEdit}
