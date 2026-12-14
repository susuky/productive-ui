'use strict'
const {main,path}=require('./basecore.cjs')
const {controls}=require('./controls.cjs')
const fs=require('node:fs')
async function frame(u,c,data,name) {
 const {log,alias}=data
 await c.peek(name);await u.shot(name.startsWith('M08-')?'screen-'+name:name)
 const sel={W12:'#proof-pixels',W20:'#proof-image',W09:name.endsWith('before')?'#proof-before':'#proof-after',W04:name.endsWith('before')?'#proof-images canvas:first-child':'#proof-images canvas:last-child'}[alias]
 if(name.endsWith('before')||name.endsWith('after')){
  log('view-mode',{name,sel,css:await u.loc(sel).evaluate(e=>({display:getComputedStyle(e).display,clip:getComputedStyle(e).clipPath,visibility:getComputedStyle(e).visibility,b:e.getBoundingClientRect().toJSON()}))})
  await c.raster('render-'+name,sel)
 }
}
async function proof(u,c,data,name,both=true,enter=true,exit=true){
 if(enter)await u.click('compare','Compare '+name,240)
 if(both){
  await c.mode('before');await frame(u,c,data,name+'-before')
  await c.mode('after');await frame(u,c,data,name+'-after')
  await c.mode('split')
 }
 await frame(u,c,data,name+'-split')
 if(exit) await u.click('edit','Editor '+name,180)
}
async function sender(data) {
 const {fresh,log,root,mobile,alias,r}=data
 const u=await fresh(),c=controls(u,data)
 const {click,shot,choose,paint,brush,dl,wait,split,ctx}=u
 const {peek,raster,layer,undo,redo,native,key,mode,tabTo}=c
 await choose(path.join(root,'fixtures/harbor.png'))
 await peek('M01-png');await shot('M01-png');await raster('art-initial')
 await brush()
 await paint(.18);await peek('M02-first');await raster('art-first')
 await click('pin','Pin before',310);await peek('M02-pinned');await raster('art-pinned')
 await paint(.39);await peek('M02-second');await raster('art-second')
 await proof(u,c,data,'M02')
 await undo();await peek('M03-undo');await raster('art-undo')
 await proof(u,c,data,'M03-undo')
 await redo();await peek('M03-redo');await raster('art-redo')
 await proof(u,c,data,'M03-redo')
 await layer();await peek('M04-hide');await raster('art-hide')
 await proof(u,c,data,'M04-hide')
 await layer();await peek('M04-show');await raster('art-show')
 await proof(u,c,data,'M04-show',true,true,false)
 for(const [k,x] of [['left',.33],['right',.67]]){
  await split(x,async pt=>{log('mid-drag',{k,pt});await frame(u,c,data,'M05-'+k+'-moving')})
  await frame(u,c,data,'M05-'+k+'-released')
 }
 if(!mobile){
  try{
   await tabTo('[role=slider][aria-label]');await key('ArrowRight');await peek('M05-key-right');await key('ArrowLeft');await peek('M05-key-return')
  }catch(e){log('keyboard-issue',{message:e.message});await shot('M05-keyboard-issue')}
 }
 await proof(u,c,data,'M06',true,false,true)
 await peek('M06-editor');await raster('art-returned')
 await paint(.60);await peek('M06-third');await raster('art-third')
 await click('compare','Compare after third stroke',210)
 await click('replace','Replace before',280);await shot('M07-confirmation')
 await click(({W12:'#replace-confirm [value="replace"]',W20:'#proof-accept',W09:'#confirm-pin',W04:'#confirm-pin [value="replace"]'})[alias],'Confirm replacement',280)
 await click('edit','Editor after replacement',250)
 await paint(.81);await peek('M07-fourth');await raster('art-fourth')
 await proof(u,c,data,'M07',true,true,false)
 for(const [k,x] of [['first',.315],['second',.685]]){
  await split(x);await frame(u,c,data,'M08-'+k)
  await dl('M08-'+k+'.png','export',300)
 }
 if(process.env.STOP_AFTER_EXPORT==='1'){await ctx.close();return}
 await click('edit','Editor for native files',250)
 await peek('M09-editor');await raster('art-ready')
 await native('M09-native.png')
 await native('M10-native.json')
 await click('compare','Compare for handoff',250)
 await frame(u,c,data,'M11-sender')
 await dl('M11-portable.json','save')
 await ctx.close();log('closed',{who:'sender'})
}
async function original(data){
 const {fresh,attach,log}=data
 const v=await fresh('miniPaint','original/product'),c=controls(v,data)
 try{
  await v.choose(attach('M10-native.json'))
  await c.peek('M10-open');await c.raster('original-open');await v.shot('M10-open')
  await c.layer();await c.peek('M10-hide');await c.raster('original-hide');await v.shot('M10-hide')
  await c.layer();await c.peek('M10-show');await c.raster('original-show')
  await v.brush();await v.paint(.29);await c.peek('M10-edited');await c.raster('original-edited');await v.shot('M10-edited')
  await c.native('M10-edited.json')
 }catch(e){
  await v.shot('M10-blocked');data.r.originalError=e.stack
  console.log('M10',data.alias,data.size,e.message.slice(0,160))
 }finally{await v.ctx.close()}
}
async function recipient(data){
 const {fresh,attach,log}=data
 const v=await fresh('recipient'),c=controls(v,data)
 await v.choose(attach('M11-portable.json'));await c.peek('M11-open');await c.raster('recipient-open')
 await proof(v,c,data,'M11-restored',true,true,false)
 await v.dl('M11-reopened.json','save')
 await v.dl('M11-restored.png','export')
 await v.click('edit','Editor in fresh browser',240)
 await v.brush();await v.paint(.29);await c.peek('M12-edit');await c.raster('recipient-edit')
 await proof(v,c,data,'M12-next',true,true,false)
 await v.dl('M12-split.png','export')
 await v.dl('M12-project.json','save')
 await v.click('edit','Edit after transfer',220)
 await c.undo();await c.peek('undo-after-transfer');await c.raster('recipient-undo')
 await proof(v,c,data,'restored-undo',false,true,false)
 await v.dl('undo-split.png','export')
 await v.click('edit','Continue after Undo',210)
 await v.paint(.70);await c.peek('continue-after-undo');await c.raster('recipient-resumed')
 await proof(v,c,data,'resumed',false,true,false)
 await v.dl('continued.json','save');await v.dl('continued.png','export')
 await v.ctx.close()
}
main(async data=>{
 const {r,log}=data
 await sender(data)
 if(process.env.STOP_AFTER_EXPORT==='1')return
 await original(data)
 await recipient(data)
})