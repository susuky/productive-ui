const {run,out,input,read,aliases,sizes,wait,fs,path,settle}=require('./base.cjs'),{bind,note1,note2}=require('./ui.cjs')
const {download,query,setCheck,reverse}=require('./flow.cjs')
const {phone}=require('./phone.cjs')
run(async open=>{
 for(const a of aliases)for(const i of [1,2,3,4]){
  const u=bind(await open(a,i),'saved/'+a+'/'+sizes[i].join('x'))
  const d=(a==='V33'?'repair/':'visual/')+a+'/1440x900/downloads/09-handoff/'
  const previous=u.snap
  u.snap=async(stem,ms)=>{
   await previous(stem,ms)
   if(['10-corrected','11-C114-saved','11-undone'].includes(stem)){
    out(u.dir+'/'+stem+'-state.json',await u.p.evaluate(()=>JSON.parse(localStorage.getItem('checkin-desk/v1'))))
    if(stem==='11-C114-saved')await download(u,'11-saved')
   }
  }
  try{await phone(u,d+fs.readdirSync(d)[0]);console.log(u.dir,'ok')}
  catch(e){await u.err(e)}finally{await u.ctx.close()}
 }
})
