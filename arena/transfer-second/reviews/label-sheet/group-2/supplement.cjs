const {main,aliases,aria,shot,fs,write,file,settings,ready,read}=require('./common.cjs')
const {role,act,btn,field,edit,set,report,choose}=require('./actions.cjs')
const {download,importFile,record,dialogs,fail}=require('./io-repair.cjs')
main(async({open})=>{for(let a of aliases){
 let p=await open(a),o={}
 try {
  dialogs(p,a)
  await choose(p,a,/Guest/)
  for(const [label,x,y] of [['cornerDesktop',199,147],['edgeDesktop',196,144]]){
   let b=await role(p,'group','A4 sticker sheet').boundingBox()
   await p.mouse.move(b.x+x*b.width/210,b.y+y*b.height/297)
   await p.mouse.down()
   await p.mouse.move(b.x+(x-6)*b.width/210,b.y+(y-3)*b.height/297,{steps:8})
   await p.mouse.up();await ready(p)
   o[label]=await report(p)
   await record(p,a,label)
   if(await btn(p,'Undo').isEnabled())await act(p,btn(p,'Undo'),true)
  }
  await set(p,'Height',39.5);o.height=await report(p);await record(p,a,'precise-height')
  await download(p,a,'height.json')
  await act(p,btn(p,'Undo'),true);o.afterUndo=await report(p)
  await download(p,a,'height-undo.json')
  console.log(a,o.cornerDesktop.Width.value,o.edgeDesktop.X.value,o.edgeDesktop.Width.value,o.height.Height.value,o.afterUndo.Height.value)
 }catch(e){await fail(p,a,'supplement',e)}
 finally{write(file(a,'supplement.json'),o);await p.context().close()}
}})
