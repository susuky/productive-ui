const {run,upstream,site}=require('./kit.cjs')
const jobs={}
for(let [base,name] of [[site,'v26'],[upstream,'upstream']])jobs[name]=async t=>{
 let {goto,snap,shot,hit,pos,act,type,save,by}=t;await goto('older.svg','rise',base)
 await t.p.evaluate(()=>{for(const e of ['dblclick','mousedown','mouseup','touchstart','touchend'])document.addEventListener(e,x=>console.debug('review:'+JSON.stringify([x.timeStamp,'原生'+e,x.isTrusted,x.target.id,x.detail])),{capture:true,passive:true})})
 await act('#tool_text');await hit('pink',0,.35);await snap('初始');let [x,y]=await pos('pink',6,.4)
 await t.cdp.send('Input.synthesizeTapGesture',{x,y,tapCount:2,gestureSourceType:'touch'})
 await snap('雙點',{x,y});await shot('double');await type('H');await snap('續打 H');await shot('after')
 let f=await save('actual');await goto(f,'rise',site);await snap('重開');await shot('return')
}
run('comparisonTall',jobs,[[390,1130],[320,1100]])