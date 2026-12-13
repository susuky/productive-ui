const {run,order,wait,path,base,write,fs,out,sizes,data,fixture}=require('./common.cjs'),{hit,file,btns}=require('./controls.cjs'),{open,close,ann,transfer,select,has}=require('./stages.cjs'),{matched}=require('./matched.cjs'),{download,exportWork,restore,undo,append,saveVersion}=require('./operate.cjs')
run(async fresh=>{
 for(let i of process.argv.slice(2).map(Number))for(let a of order){
 let c=await matched(fresh,a,i,'first-ops')
 try{
 await restore(c,'restore-A')
 if(!/Harbor/.test(await c.p.title()))throw Error('restore stop')
 await undo(c,'undo-A')
 if(!/Boardwalk/.test(await c.p.title()))throw Error('undo stop')
 await append(c)
 await saveVersion(c,data.phoneName,'phone')
 console.log('save',a,i,(await btns(c)).split('\n').filter(x=>/Restore|Back|Export|手機|Close|eturn/.test(x)).slice(-8).join(' '))
 await close(c);await open(c);await c.snap('reopened-list')
 let d=await exportWork(c,'return')
 console.log('return',a,i,d.obj?.draft===data.draft+data.phoneAppend,d.obj?.versions?.map(x=>x.name))
 await close(c);await hit(c,'Browser Save');await c.snap('browser-save')
 await c.p.reload({timeout:12000});await c.snap('reload')
 await hit(c,'Download');await c.snap('download')
 console.log('menu',a,i,(await c.aria()).split('\n').filter(x=>/Markdown|HTML|Download|menuitem/.test(x)).join(' ').slice(0,300))
 let r=await fresh(a,0,'first-ops-return-'+i)
 try{
 await transfer(r,d.full);let back=await exportWork(r,'regenerated')
 console.log('back',a,i,back.obj?.draft===data.draft+data.phoneAppend,back.obj?.versions?.length)
 }finally{await r.ctx.close()}
 }catch(e){console.log('first problem',a,i,e.message.slice(0,240),(await btns(c)).split('\n').slice(-9).join(' '));c.log('first problem',{message:e.message});await c.snap('problem')}
 await c.ctx.close()
 }
})
