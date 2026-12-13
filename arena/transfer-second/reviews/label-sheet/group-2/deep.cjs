const {main,aliases,aria,shot,fs,write,file,settings,ready,read}=require('./common.cjs')
const {role,act,btn,field,edit,set,report,choose,mobile,navigate}=require('./actions.cjs')
const {download,importFile,record,dialogs,fail}=require('./io.cjs')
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
  await dl('original')
  phase='short'
  await edit(p,a)
  await dl('team')
  phase='overlap'
  await change('X',96)
  await save('overlap');await dl('overlap')
  await tap('Undo');await save('overlap-undo');await dl('overlap-undo')
  phase='margin'
  await change('X',116)
  await save('margin');await dl('margin')
  await tap('Undo');await save('margin-undo');await dl('margin-undo')
  phase='rotate'
  await choose(p,a,/Info/)
  await save('rotation-before')
  await tap('Rotate right 90°')
  await save('rotation');await dl('rotation')
  await download(p,a,'rotation.svg')
  await tap('Undo');await save('rotation-undo');await dl('rotation-undo')
  phase='guest'
  await choose(p,a,/Guest/)
  await save('drag-before')
  await drag(p,153,126,4,2)
  await save('drag');await dl('drag')
  console.log(a,'drag',o.drag.X.value,o.drag.Y.value,o.drag.Width.value)
  await tap('Undo')
  await save('drag-undo')
  phase='corner'
  await drag(p,199,147,-6,-3)
  await save('corner');await dl('corner')
  if(!isDeepStrictEqual(read(file(a,'corner.json')).pages,read(file(a,'team.json')).pages))await tap('Undo')
  await drag(p,196,144,-6,-3)
  await save('edge');await dl('edge')
  if(!isDeepStrictEqual(read(file(a,'edge.json')).pages,read(file(a,'team.json')).pages))await tap('Undo')
  console.log(a,'corner',o.corner.X.value,o.corner.Width.value,'edge',o.edge.X.value,o.edge.Width.value)
  phase='manual'
  await change('X',110);await change('Y',108);await change('Width',87.5)
  await save('exact');await dl('exact')
  phase='undo-text'
  await change('Text','Temporary guest')
  await save('temporary');await dl('temporary')
  await tap('Undo');await save('temporary-undo');await dl('temporary-undo')
  phase='save'
  await tap('Spare');await choose(p,a,/Ticket/);await tap('Save')
  await save('saved-spare')
  await reopen(v);await save('reopened-spare');await dl('reopened')
  await download(p,a,'spare.svg')
  await tap('Front');await choose(p,a,/Guest/);await save('reopened-guest')
  await dl('project');await download(p,a,'front.svg')
  console.log(a,'saved',o['reopened-spare'].Text.value,'width',o['reopened-guest'].Width.value)
  phase='transfer'
  await p.context().close()
  p=await open(a,[390,640]);dialogs(p,a)
  await importFile(p,a,'project.json')
  await save('imported')
  await dl('transfer')
  o.transferComparison={time:new Date().toISOString(),equal:isDeepStrictEqual(read(file(a,'transfer.json')).pages,read(file(a,'project.json')).pages)}
  await choose(p,a,/Guest/)
  await change('Text','Guest B')
  await tap('Save');await reopen([390,640])
  await save('continued');await dl('continued')
  console.log(a,'transferred',o.transferComparison.equal,o.continued.Text.value)
  phase='another'
  await p.context().close()
  p=await open(a,v);dialogs(p,a)
  await tap('Spare');await tap('Save');await save('base-saved')
  await importFile(p,a,'../another.json')
  await save('new');await dl('new')
  await tap('Undo');await save('restored');await dl('restored')
  await importFile(p,a,'../empty.json')
  await save('empty-response');await dl('after-empty')
  await reopen(v);await save('base-reopened');await dl('base-reopened')
  console.log(a,'restored',o.restored.Text.value,o['base-reopened'].Text.value)
 }catch(e){await fail(p,a,'deep-'+phase,e)}
 finally{write(file(a,'deep-results.json'),o);await p.context().close()}
}})
