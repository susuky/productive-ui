const {run,order,wait,path,base,write,fs,out,sizes,data,fixture}=require('./common.cjs'),{hit,file,btns}=require('./controls.cjs'),{open,close,ann,transfer,select,has}=require('./stages.cjs'),{matched}=require('./matched.cjs'),{download,exportWork,restore,undo,append,saveVersion}=require('./operate.cjs')
async function swipe(c){
 const session=await c.ctx.newCDPSession(c.p),x=165,y=c.height-76
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
 for(let i=1;i<=6;i++){await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-24*i}]});await wait(34)}
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await session.detach()
 c.log('swipe up',{x,y,to:y-144});await wait(370)
}
async function native(c,which,s){
 let re=new RegExp('^'+which+'(?:\\s|$)')
 if(!await has(c,re))await hit(c,'Download')
 await c.snap(s+'-menu',170)
 return download(c,re,s)
}
async function flow(fresh,a,i){
 let c=await matched(fresh,a,i,'workflow')
 try{
 if(i===4||i===2){await swipe(c);await c.snap('last-change')}
 await restore(c,'restore-A')
 if(!/Harbor/.test(await c.p.title()))throw Error('restore stop')
 if(c.touch&&await has(c,'Undo')){
 await hit(c,'Undo');await c.snap('undo-A')
 }else await undo(c,'undo-A')
 if(!/Boardwalk/.test(await c.p.title()))throw Error('undo stop')
 await append(c)
 await saveVersion(c,data.phoneName,'phone')
 if(await has(c,'Close versions'))await close(c)
 await open(c);await c.snap('reopened-list')
 let d=await exportWork(c,'return')
 await close(c);await hit(c,'Browser Save');await c.snap('browser-save')
 await c.p.reload({timeout:13000});await c.snap('reload')
 let md=await native(c,'Markdown','post-save-md')
 await wait(240)
 let html=await native(c,'HTML','post-save-html')
 console.log(a,i,'flow',d.obj?.draft===data.draft+data.phoneAppend,d.obj?.versions?.length,md.text===data.draft+data.phoneAppend,html.text.includes('手機確認'),html.f)
 let r=await fresh(a,0,'workflow-return-'+i)
 try{
 await transfer(r,d.full);let back=await exportWork(r,'regenerated')
 console.log('back',a,i,back.obj?.draft===data.draft+data.phoneAppend,back.obj?.versions?.length)
 }finally{await r.ctx.close()}
 }catch(e){console.log('problem',a,i,e.message.slice(0,260),(await btns(c)).split('\n').slice(-9).join(' '));c.log('problem',{message:e.message});await c.snap('problem')}
 await c.ctx.close()
}
if(require.main===module)run(async fresh=>{
 for(let i of process.argv.slice(2).map(Number))for(let a of order)await flow(fresh,a,i)
})
module.exports={swipe,native,flow}
