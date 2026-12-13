const {fs,path,dir,entries,sizes,wait,input,save,start,open,aria,shot}=require('./base.cjs')
const {btn}=require('./discover.cjs'),{receive}=require('./routes.cjs')
const {mobile,field,pos,visible,gesture,bring,press,write,record,change,editVals}=require('./human.cjs')
const {row,marker,waitSet,newVals,logit,snap,down,leave,add,undo,pan,handoff,desktop}=require('./journey.cjs')
async function run(b,a,folder){
 const stem=folder+'/'+a,log=[]
 fs.mkdirSync(stem,{recursive:true})
 let p=await open(b,a,sizes[0],{onDialog:message=>logit(log,'dialog',{message})})
 try{
  await receive(p);await snap(p,stem,log,'received-first')
  for(let via of ['marker','row']){
   for(let n of ['01','02','03','04']){
    await leave(p,a,log)
    let label=via+n
    if(via==='marker'){
     if(n==='01'||n==='02'||n==='03'){await press(p,btn(p,/全館/),log,'全館');await waitSet(p)}
     if(n==='03'){for(let i=0;i<1;i++){await press(p,btn(p,/放大|Zoom in/),log,'放大');await waitSet(p)}}
     let target=btn(p,new RegExp('^'+n+' (入口|A-12)，')).first()
     let v=await visible(p,target);logit(log,'marker target',{n,v})
     if(v?.ok)await p.mouse.click(v.x,v.y)
     else throw Error('marker not visible '+JSON.stringify(v))
    }else await press(p,row(p,n),log,label)
    await waitSet(p)
    if(a==='V09'&&!await field(p,'備註').count())await press(p,row(p,n),log,'展開')
    await snap(p,stem,log,label)
    let note=await field(p,'備註').count()?await field(p,'備註').inputValue():(await p.getByRole('listitem').nth(Number(n)-1).innerText())
    console.log(a,label,JSON.stringify(note.slice(0,65)));logit(log,'note',{label,note})
   }
  }
  await down(p,a,stem,log,'same')
 }catch(e){
  logit(log,'error',{err:String(e),stack:e.stack});console.log('error',stem,e.message.slice(0,220))
  await snap(p,stem,log,'failure')
 }finally{
  save(stem+'/work.json',log);await p.context().close()
 }
}
module.exports={run}
if(require.main===module)start(async b=>{for(let {alias:a} of entries){if(process.argv[3]&&a!==process.argv[3])continue;await run(b,a,process.argv[2]||'access')}})
