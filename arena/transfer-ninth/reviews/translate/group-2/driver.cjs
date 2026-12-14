const {fs,path,read,save,now,sizes,launch,view,ui}=require("./env.cjs")
const {Visit,aliases}=require("./visit.cjs")
let current=null
launch(aliases,async(open,base)=>{
 let actions={},u,p,ix=-1,quit=false,group="visual"
 const next=async()=>{if(u)await u.close();++ix;if(ix>=12)return;u=await new Visit(open,base,aliases[Math.floor(ix/3)],sizes[ix%3],group).start();p=u.p;console.log(u.alias,u.size,await view(p));await u.dump()}
 const run=async cmd=>{try{await eval("(async()=>{"+cmd+"})()")}catch(e){console.log(e.message);if(u){u.note('error',e.message);await u.dump()}}}
 for(let i=0;!quit;i++){
  while(!fs.existsSync("cmd"+i+".js"))await new Promise(r=>setTimeout(r,150))
  await run(fs.readFileSync("cmd"+i+".js","utf8"))
  console.log('END',i,now());fs.writeFileSync("done"+i,"")
 }
 if(u)await u.close()
}).catch(console.error)

