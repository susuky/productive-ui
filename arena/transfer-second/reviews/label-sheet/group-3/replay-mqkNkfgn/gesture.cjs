const {fs,products,sizes,run,open,snap,save,settle}=require('./harness.cjs')
const {act,edit,btn,observe,select}=require('./ui.cjs'),{parse,json,eq,reopen}=require('./flow.cjs')
async function gesture(o,x,y,dx,dy){
 let {p,c,mobile}=o
 const box=await p.getByRole('group',{name:'A4 sticker sheet'}).boundingBox()
 const at=f=>({x:box.x+(x+dx*f)*box.width/210,y:box.y+(y+dy*f)*box.height/297})
 if(mobile){
  const api=await c.newCDPSession(p)
  await api.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[at(0)]})
  for(let i=1;i<=7;i++)await api.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[at(i/7)]})
  await api.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await api.detach()
 }else{
  await p.mouse.move(at(0).x,at(0).y);await p.mouse.down();await p.mouse.move(at(1).x,at(1).y,{steps:9});await p.mouse.up()
 }
 await p.waitForTimeout(220)
 return {mm:[x,y,dx,dy],box,from:at(0),to:at(1),result:await observe(o)}
}
module.exports={gesture}
if(require.main===module)run(async b=>{
 let mode=process.argv[2]||'touch'
 for(let a of products){
  const dir=mode+'/'+a+'/', log={};fs.mkdirSync(dir,{recursive:true})
  let o={a,...await open(b,a,mode==='touch'?sizes[1]:sizes[0])},{p,c}=o
  try{
   await select(o,'Guest');await snap(o.p,dir+'selected');log.start=await observe(o)
   log.drag=await gesture(o,150,124,5,4);await snap(o.p,dir+'drag')
   if(!eq(log.drag.result,log.start))await act(o,btn(p,'Undo'))
   log.beforeCorner=await observe(o)
   log.corner=await gesture(o,197,145,-9,-6);await snap(o.p,dir+'corner')
   if(!eq(log.corner.result,log.beforeCorner))await act(o,btn(p,'Undo'))
   log.beforeEdge=await observe(o)
   log.edge=await gesture(o,197,126,-10,0);await snap(o.p,dir+'edge')
   if(!eq(log.edge.result,log.beforeEdge))await act(o,btn(p,'Undo'))
   log.beforeFields=await observe(o)
   for(let [k,v] of Object.entries({X:109,Y:107,Width:87.5,Height:39}))await edit(o,k,v)
   await snap(o.p,dir+'fields');log.fields=await observe(o)
   await act(o,btn(p,'Save'));await reopen(o);await snap(o.p,dir+'reopen');log.reopen=await observe(o)
   let expected=parse('../../../original/sample.json');Object.assign(expected.pages[0].stickers[7],{x:109,y:107,width:87.5,height:39})
   log.correctJSON=eq(await json(o,dir+'full.json'),expected)
   console.log(a,...['drag','corner','edge'].map(k=>Object.values(log[k].result).slice(2,6).join(',')),log.correctJSON)
  }catch(e){console.log(a,e.message);log.failure=String(e.stack);await snap(o.p,dir+'failure')}
  finally{save(dir+'actions.json',log);await c.close()}
 }
})

