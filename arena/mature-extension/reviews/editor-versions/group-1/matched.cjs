const {run,order,wait,path,base,write,fs,out,sizes}=require('./common.cjs'),{hit,file,btns}=require('./controls.cjs'),{open,ann,transfer,select}=require('./stages.cjs')
async function matched(fresh,a,i,prefix='matched'){
 let c=await fresh(a,i,prefix)
 try{
 await file(c,'Open from Disk',ann);await c.snap('initial')
 if(await c.p.title()!=='North Quay release')throw Error('title after Open: '+await c.p.title())
 await transfer(c);await open(c);await c.snap('choices');await select(c,1)
 let aria=(await c.aria()).split('dialog "Versions"').at(-1)
 console.log(a,i,await c.p.title(),aria.includes('Rope'),aria.includes('17:00'),aria.split('\n').filter(x=>/Restore|removed \+/.test(x)).join(' ').slice(0,110))
 }catch(e){console.log('problem',a,i,e.message.slice(0,300));c.log('problem',{message:e.message});await c.snap('problem')}
 return c
}
if(require.main===module)run(async fresh=>{
 for(let i=0;i<sizes.length;i++)for(const a of order){
 let c=await matched(fresh,a,i);await c.ctx.close()
 }
})
module.exports={matched}
