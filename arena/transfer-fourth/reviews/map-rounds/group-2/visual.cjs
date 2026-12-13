const {run,aliases,sizes,sample,sleep,say,T,R,snap,ui,fs,path}=require('./common.cjs')
const {btn,go,load,short}=require('./actions.cjs')
run(async({open,b,url})=>{
 const desktops={}
 for(let a of aliases){
  await Promise.all(sizes.map(async(_,i)=>{
   let p=await open(a,i)
   let prefix='visual/'+p.label
   p.log=prefix+'.jsonl'
   try{
    await snap(p,prefix+'-initial'); await load(p)
    await snap(p,prefix+'-import')
    await short(p,a);await snap(p,prefix+'-active')
    fs.writeFileSync(prefix+'.aria',await ui(p))
    say(p.label,'done')
   }catch(e){say(p.label,'FAIL',e.message);await snap(p,prefix+'-first-fail');fs.writeFileSync(prefix+'.fail.aria',await ui(p))}
   if(!i)desktops[a]=p;else await p.context().close()
  }))
 }
 say('Visual ready')
 if(process.argv.includes('--hold')){
  for(let k=0;k<1600;k++){if(fs.existsSync('first/start'))break;await sleep(500)}
  if(!fs.existsSync('first/start'))return
 }
 if(fs.existsSync('first-judgments.json')||fs.existsSync('first/start'))await require('./first-run.cjs')({open,b,url,desktops})
}).catch(e=>{console.error(e);process.exitCode=1})
