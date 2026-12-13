const {run,aliases,sizes,sample,sleep,say,T,R,snap,ui,fs,path}=require('./common.cjs')
run(async({open})=>{
 let p=await open('original/app')
 say('ORIGINAL',await ui(p));await p.mouse.click(512,493);await sleep(300);say(await ui(p))
 await snap(p,'original-click')
 await p.context().close()
 for(let a of aliases){
   for(let i of [0,4]){
    let p=await open(a,i)
    say(p.label,await ui(p))
    await p.context().close()
   }
 }
}).catch(e=>{console.error(e);process.exitCode=1})
