const {btn,record,use}=require('./actions.cjs')
const {snap,aria,save,fs,settle}=require('./base.cjs')
const {row}=require('./active.cjs')
const {map}=require('./add.cjs')
const {tap,out}=require('./transfer2.cjs')
const {gesture}=require('./edit.cjs')
const pan=async x=>{
 const {p,i}=x,r=await map(x).boundingBox()
 const [u,v]=[Math.round(r.x+r.width*.58),Math.round(r.y+r.height*.62)],dx=i?-40:-76,dy=i?20:45
 record(x,{action:'pan',u,v,dx,dy})
 if(i)await gesture(p,u,v,u+dx,v+dy)
 else{await p.mouse.move(u,v);await p.mouse.down();await p.mouse.move(u+dx,v+dy,{steps:14});await p.waitForTimeout(130);await p.mouse.up()}
 await settle(p,480)
}
const select=async(x,k)=>{
 const {p,a}=x
 await tap(x,row(x,k,false),'select-'+k)
 await settle(p,340)
 if(await btn(x,'儲存').count())await use(x,btn(x,'儲存'),'save-selection-'+k)
 await settle(p,550)
}
module.exports=async x=>{
 const {p,d,a}=x
 if(a==='V16')await require('./reverse2.cjs')(x)
 await tap(x,p.getByText('分區圖',{exact:true}).first(),'switch-zone')
 await settle(p,350)
 await tap(x,btn(x,/^(放大|Zoom in)$/),'zoom-in')
 await settle(p,550)
 await pan(x)
 await snap(p,d+'/zoned')
 await select(x,4)
 await snap(p,d+'/before-reload')
 await out(x,'before-reload')
 await p.reload()
 await snap(p,d+'/reloaded',720)
 await out(x,'reloaded')
 const context=p.context(),location=p.url()
 await p.close()
 const np=await context.newPage()
 np.setDefaultTimeout(2600)
 await np.goto(location)
 x.p=np
 await snap(np,d+'/reopened',750)
 await out(x,'handoff')
}
module.exports.select=select
module.exports.pan=pan
