const {run,choose,file,delay,focus,chapter,key,cmState,work,nav,button,press,text}=require('./tech.cjs')
run(async env=>{for(const id of choose)await work(env,id,'editor-keys',async({page,record:r,shot,base})=>{
 await file(page)
 await chapter(page,0);await delay(600)
 const log=[]
 const track=async(k)=>{const f=await focus(page);log.push([k,f]);return f.join(' ')}
 r.start=await cmState(page);await track('L14')
 const shortcut=id==='M04'?'Alt+n':'Alt+o'
 await key(page,shortcut,350);let target=await track(shortcut)
 r.panel=await shot(base+'-panel')
 for(let i=0;i<20;i++){
 if(target.includes('Notes')&&target.includes('35')){await key(page,'Enter');await track('Enter');break}
 await key(page,'Tab',65);target=await track('Tab')
 if(log.at(-1)[1][0]==='TEXTAREA')break
 }
 r.focus=log;r.position=await cmState(page);r.shot=await shot(base+'-after')
 if(r.position.text!==text){await key(page,'Control+z',380);r.afterUndo=await cmState(page)}
 console.log(id,r.start.focused,log.map(([k,t])=>k+' '+(t[1]||t[2]||t[0]).slice(0,14)),r.position.line,JSON.stringify(r.position.lineText),r.afterUndo?.text===text)
})})
