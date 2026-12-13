const {run,aliases,sizes,sample,sleep,say,T,R,snap,ui,fs,path}=require('./common.cjs')
const {btn,go,load}=require('./actions.cjs')
run(async({open})=>{
 for(let i of [0,4]){
  let p=await open('original/app',i)
  await go(p,'Zoom in');await go(p,'Zoom out')
  if(i==0){await p.mouse.move(400,320);await p.mouse.down();await p.mouse.move(525,390,{steps:8});await p.mouse.up();await p.keyboard.press('ArrowUp')}
  else await p.touchscreen.tap(145,287)
  await R(p,'radio','分區圖')[i?'tap':'click']()
  await go(p,'全館');await snap(p,'original-'+i);say(await ui(p))
  await p.context().close()
 }
 for(let a of aliases)for(let i of [0,4]){
    let p=await open(a,i)
    try{await load(p)}catch(e){say(e.message)}
    say(p.label,await ui(p))
    await p.context().close()
 }
}).catch(e=>{console.error(e);process.exitCode=1})
