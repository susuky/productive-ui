const {main,aliases,aria,shot,fs,write,file,settings,ready,read}=require('./common.cjs')
const {role,act,btn,field,edit,set,report,choose,mobile,navigate}=require('./actions.cjs')
const {download,importFile,record,dialogs,fail}=require('./io-repair.cjs')
const {isDeepStrictEqual}=require('node:util')
async function drag(p,x,y,dx,dy){
 let b=await role(p,'group','A4 sticker sheet').boundingBox()
 let c=await p.context().newCDPSession(p)
 for(let i=0;i<=7;i++){
  const type=i===0?'touchStart':i===7?'touchEnd':'touchMove'
  const pt={x:b.x+(x+dx*i/6)*b.width/210,y:b.y+(y+dy*i/6)*b.height/297}
  await c.send('Input.dispatchTouchEvent',{type,touchPoints:i===7?[]:[pt]})
  await p.waitForTimeout(32)
 }
 await c.detach();await ready(p)
}
const original=read('../../original/sample.json')
let fresh={version:1,name:'Another page',pages:[{id:'alternate',name:'New page',stickers:[{...original.pages[0].stickers[2],id:'new-host',text:'Alternate'}]}]}
write('another.json',fresh)
write('empty.json',{...fresh,pages:[{...fresh.pages[0],stickers:[]}]})
main(async({open})=>{for(let a of aliases.filter(a=>!process.argv[2]||process.argv.slice(2).includes(a))){
 const v=[390,844],o={}
 let p=await open(a,v),phase='start'
 const tap=n=>act(p,btn(p,n))
 const dl=n=>download(p,a,n+'.json')
 const save=async n=>{await record(p,a,n);o[n]=await report(p)}
 const change=async(n,v)=>{await set(p,n,v);if(await field(p,n).evaluate(e=>document.activeElement===e))await field(p,n==='Printed date'?'Text':'Printed date').tap();await p.waitForTimeout(80)}
 const reopen=async v=>{let ctx=p.context();await p.close();p=await open(a,v,ctx);dialogs(p,a)}
 try {
  dialogs(p,a)
  phase='another'
  await tap('Spare');await tap('Save');await save('retry-base-saved')
  await importFile(p,a,'../another.json')
  await save('retry-new');await dl('new')
  await tap('Undo');await save('restored');await dl('restored')
  await importFile(p,a,'../empty.json')
  await save('empty-response');await dl('after-empty')
  await reopen(v);await save('base-reopened');await dl('base-reopened')
  console.log(a,'restored',o.restored.Text.value,o['base-reopened'].Text.value)
 }catch(e){await fail(p,a,'retry-'+phase,e)}
 finally{write(file(a,'retry-results.json'),o);await p.context().close()}
}})
