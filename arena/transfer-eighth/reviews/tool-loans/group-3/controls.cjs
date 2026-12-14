const {fs,path,out,base,sample,sizes,aliases,now,write,run,change,open,ui,info}=require('./ui.cjs')
async function controls(s,dir,log=[],keys=false){
 const {alias:a,p,mobile}=s,loc=selector=>p.locator(selector),b=name=>p.getByRole('button',{name}),txt=text=>p.getByText(text,{exact:true}),q=x=>typeof x==='string'?loc(x):x
 const wait=t=>p.waitForTimeout(t)
 async function hit(x,label=''){
   x=q(x)
   const str=label||String(x)
   if(mobile){await x.tap();log.push('tap '+str)}
   else if(keys && await x.evaluate(e=>['BUTTON','SUMMARY','A'].includes(e.tagName)||e.getAttribute("role")==="button"||e.tabIndex>=0)){
    if(!await x.evaluate(e=>e===document.activeElement)){await x.click({trial:true});await x.focus();log.push("focus "+str)}
    await p.keyboard.press("Enter");log.push("Enter "+str)
   }else{await x.click();log.push('click '+str)}
   await wait(90)
 }
 async function fill(x,value,label=''){
  x=q(x)
  if(mobile)await x.tap()
  else if(keys){await x.click()}
  const isdate=await x.evaluate(e=>e.type==='date')
  if(keys&&!mobile&&!isdate){await p.keyboard.press("Control+a");if(value)await p.keyboard.insertText(value);else await p.keyboard.press('Backspace')}
  else await x.fill(value)
  log.push((mobile?'tap + ':keys?'click + ':'')+'enter '+JSON.stringify(value)+' in '+(label||String(x)))
  await wait(125)
 }
 async function choose(x,file){
  const fc=p.waitForEvent('filechooser');await hit(x);await (await fc).setFiles(file);log.push("choose "+path.basename(file));await wait(320)
 }
 p.on("dialog",d=>{log.push("accept "+d.message());d.accept()})
 async function down(x,tag,ext='json'){
  const [d]=await Promise.all([p.waitForEvent('download'),hit(x)])
  const file=path.join(dir,tag+'-'+d.suggestedFilename().replace(/[^a-zA-Z0-9._-]/g,'-'));await d.saveAs(file);log.push('download '+path.basename(file));return file
 }
 return {s,dir,log,keys,a,p,mobile,loc,b,txt,wait,hit,fill,choose,down}
}
module.exports={controls}
