const {run,order,wait,path,base,write,fs,out,sizes,data,fixture}=require('./common.cjs'),{hit,file,btns}=require('./controls.cjs'),{open,close,ann,transfer,select,has}=require('./stages.cjs'),{matched}=require('./matched.cjs'),{download,exportWork,restore,undo,append,saveVersion}=require('./operate.cjs'),{swipe,native}=require('./touchflow.cjs')
run(async fresh=>{for(let a of order){
 let c=await fresh(a,4,'reverse')
 try{
 await transfer(c);await select(c,1);await restore(c,'restore')
 const undoUI=await has(c,'Undo')
 if(undoUI){await hit(c,'Undo');await c.snap('undo')}else await undo(c,'undo')
 let redoUI=await has(c,'Redo')
 if(redoUI){await hit(c,'Redo');await c.snap('redo');await undo(c,'undo-again')}
 await select(c,2,'compare-second')
 await swipe(c);await c.snap('compare-second-last')
 await close(c)
 const curr=await native(c,'Markdown','after-second-comparison')
 console.log(a,'undo,redo,current',undoUI,redoUI,curr.text===data.draft)
 }catch(e){console.log(a,'problem',e.message.slice(0,160));c.log('problem',{message:e.message});await c.snap('problem')}
 await c.ctx.close()
}})
