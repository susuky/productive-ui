const {run,order,wait,path,base}=require('./common.cjs'),{hit,file,btns}=require('./controls-probe.cjs')
run(async fresh=>{for(const a of order){
 let c=await fresh(a,4,'probe-import')
 try{
 await hit(c,'Versions');await file(c,/^Import JSON/,path.join(base,'review-fixture.json'));await c.snap('post-file')
 const text=async()=>console.log(a,(await c.aria()).split('\n').filter(x=>! /Open from|Download"|Browser Save|Reading Mode|Generate Share|Night Mode|Spell Check|link |textbox "Markdown/.test(x)).slice(-32).join('\n'))
 await text()
 const confirms=c.p.getByRole('button',{name:/^replace|^confirm|^yes|^import(?! JSON)/i})
 if(await confirms.count()===1){await hit(c,confirms);await c.snap('received-first');await text()}
 }catch(e){console.log(a,String(e).slice(0,260));await c.snap('problem')}
 await c.ctx.close()
}})
