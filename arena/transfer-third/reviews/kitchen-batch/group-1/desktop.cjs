const {fs,path,root,load,products,sizes,input,settle,snapshot,open,run,save}=require('./common.cjs')
const {plan}=require('./planv4.cjs')
const dir=process.argv[2]||'flow'
async function download(p,u,loc,file){
 const event=p.waitForEvent('download',{timeout:6500}).catch(()=>null)
 await u.act(loc);const d=await event;if(!d)throw new Error('未收到下載 '+file)
 await d.saveAs(file);u.record('download',{name:d.suggestedFilename(),file})
}
async function reopen(p,u,file){
 const url=p.url(),c=p.context();await p.close();const q=await c.newPage()
 q.setDefaultTimeout(2500);await q.goto(url);await settle(q,360);await snapshot(q,file)
 u.record('close and reopen',file);return q
}
async function desktop(b,v){
 const f=dir+'/'+v.alias+'-1440x900',p=await open(b,v,sizes[0]),u=plan(p,v,f)
 let step='import'
 const shot=async s=>{await settle(p,100);await snapshot(p,f+'-'+s)}
 try{
 await u.recipes();await shot('import');await u.four();await u.choose(1);await u.edit(-1);await settle(p,800);await shot('active')
 step='base';await download(p,u,/^下載 CSV/,f+'-base.csv')
 step='3';await u.edit(2);await shot('three');await download(p,u,/^下載 CSV/,f+'-three.csv')
 step='1';await u.edit(-2);await shot('one');await download(p,u,/^下載 CSV/,f+'-one.csv')
 step='remove';if(v.alias==='V30')await u.choose(2)
 await u.act(/移除.*香菇豆腐蛋花湯/);await shot('removed')
 console.log(v.alias,'removed',(await u.read()).split('\n').filter(l=>/復原|還原|撤銷|恢復|取消移除|確定|是否|已移除|checkbox "水/.test(l)))
 step='undo';await u.act(/復原|還原|撤銷|恢復|取消移除/);await shot('undo')
 if(!await p.getByRole('heading',{name:'蔥花蛋拌飯',exact:true}).filter({visible:true}).count()||!/^.*蔥花蛋拌飯.*$/m.test((await u.read()).split(/(?:spinbutton|textbox)/)[0].split('heading').at(-1)))await u.choose(1)
 await shot('egg');await download(p,u,/^下載 CSV/,f+'-undo.csv')
 step='recipe';const original=v.alias==='V30'||v.alias==='V35'?/^下載原食譜 JSON$/:/^下載.*蔥花蛋拌飯.*JSON/
 await download(p,u,original,f+'-recipe.json')
 const fresh=await open(b,v,sizes[0]);try{const uu=plan(fresh,v,f+'-single');await uu.recipes([path.resolve(f+'-recipe.json')]);await snapshot(fresh,f+'-single')}finally{await fresh.context().close()}
 step='reload';await p.reload();await settle(p,350);await shot('reload')
 step='reopen';const q=await reopen(p,u,f+'-reopen'),uq=plan(q,v,f+'-reopen')
 step='work';await download(q,uq,/^(下載|另存)工作檔/,f+'-work.json');await snapshot(q,f+'-saved')
 if(v.alias==='V04'||v.alias==='V35'){await uq.openBook();await snapshot(q,f+'-library')}
 console.log(v.alias,'download complete')
 }catch(e){console.log(v.alias,step,String(e).slice(0,300));const active=p.context().pages()[0];if(active)await snapshot(active,f+'-error');fs.writeFileSync(f+'-error.log',step+'\n'+String(e))}finally{await p.context().close()}
}
module.exports={desktop,download,reopen}
if(require.main===module)run(async b=>{fs.mkdirSync(dir,{recursive:true});for(const v of products)if(!process.argv[3]||process.argv.slice(3).includes(v.alias))await desktop(b,v)})
