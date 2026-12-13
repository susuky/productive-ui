const {run,order,wait,path,base,write,fs,out,sizes,data,fixture}=require('./common.cjs'),{hit,file,btns}=require('./controls.cjs'),{open,close,ann,transfer,select,has}=require('./stages.cjs')
run(async fresh=>{
 for(let i of [4,0])for(let a of order){
 let c=await fresh(a,i,'modes')
 try{
 await file(c,'Open from Disk',ann)
 await hit(c,'Reading Mode')
 await c.snap('reading')
 let after=(await btns(c)).split('\n').filter(x=>/Reading|Edit|Return/.test(x))
 console.log(a,i,'Reading',after.join(' ').slice(0,170))
 await hit(c,/Reading Mode|Edit Mode|Back to editor|Writing Mode/i)
 await c.snap('writing')
 if(c.touch) {await hit(c,'More tools');await c.snap('more')}
 console.log(a,i,'tools',(await btns(c)).split('\n').filter(x=>/Night|Spell|Share/.test(x)).join(' '))
 for(let [l,s] of [[/Night Mode/i,'night'],[/Spell Check/i,'spell'],[/Generate Shareable Link/i,'share']]){
 if(c.touch&&!await has(c,l))await hit(c,'More tools')
 await hit(c,l);await c.snap(s)
 if(s!=='share'&&c.touch&&!await has(c,l)){await hit(c,'More tools');await c.snap(s+'-state')}
 }
 console.log('share',a,i,(await c.aria()).split('\n').filter(x=>/link|http:|URL|textbox/.test(x)).join(' ').slice(-170),c.events.filter(x=>x.action==='dialog').map(e=>e.message.slice(0,100)))
 }catch(e){console.log(a,i,'mode problem',e.message.slice(0,180),(await btns(c)).split('\n').slice(0,12).join(' ').slice(0,440));c.log('problem',{message:e.message});await c.snap('problem')}
 await c.ctx.close()
 }
})
