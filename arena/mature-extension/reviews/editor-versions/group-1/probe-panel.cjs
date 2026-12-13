const {run,order,wait,path,base}=require('./common.cjs'),{hit,file,btns}=require('./controls-probe.cjs')
run(async fresh=>{for(let index of [0,4])for(const a of order){
 let c=await fresh(a,index,'probe-panel')
 try{
 await file(c,'Open from Disk',path.join(base,'original/announcement.md'));await c.snap('open')
 await hit(c,'Versions');await c.snap('versions')
 console.log(a,index,await c.p.title(),(await btns(c)).split('\n').filter(x=>! /Open from|Download"|Browser Save|Reading Mode|Generate Share|Night Mode|Spell Check|link |textbox "Markdown/.test(x)).join('\n'))
 }catch(e){console.log(a,index,String(e).slice(0,200),await btns(c));await c.snap('problem')}
 await c.ctx.close()
}})
