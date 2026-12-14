const {fs,path,root,names,sizes,base,dot,E,W,save,make,logInit,launch}=require('./base.cjs'),{flow}=require('./flow.cjs')
async function adjacent(b,a,folder,coreFolder){
 const dir=folder+'/'+a,log={...logInit(),steps:[],started:new Date().toISOString()}
 fs.mkdirSync(dir,{recursive:true})
 const desktop=sizes[0],from=coreFolder+'/'+a+'-1440',name=({Y34:'upstream/index.html',Y28:'original/index.html',Y22:'upstream/index.html',Y14:'original.html'})[a];let x
 try{
  x=await flow(b,a,desktop,dir,log,fs.readFileSync(from+'/share-url.txt','utf8').trim());await x.shotLog('kbd-01-ready')
  const goto=async(want,key)=>{
   for(let i=0;i<44;i++){
    await x.p.keyboard.press(key)
    let f=await x.p.evaluate(()=>{let n=document.activeElement;return {id:n.id,tag:n.tagName,aria:n.getAttribute('aria-label'),node:n.querySelector(':scope > title')?.textContent,visible:n.getBoundingClientRect().width>0}})
    log.steps.push([key,f]);if(want(f))return f
    if(f.tag=='TEXTAREA'&&f.id!='note'){await x.p.keyboard.press('Escape');log.steps.push(['Escape']);if(await x.p.evaluate(()=>document.activeElement.classList.contains('ace_text-input')))break}
   }
  }
  await x.act('#note');let f=await goto(f=>f.node=='west','Shift+Tab')
  if(f){await x.shot('kbd-02-focused-west');await x.p.keyboard.press('Enter');x.trace(['keyboard','Enter']);await x.wait(140);await x.shotLog('kbd-03-west')
   let n=await goto(f=>f.id=='note','Tab')
   if(n){await x.p.keyboard.press('Control+End');await x.p.keyboard.insertText(' add');await x.wait(280);await x.shotLog('kbd-04-edited');await x.p.keyboard.press('Control+z');await x.wait(280);await x.shotLog('kbd-05-undo');await x.saveReview('kbd')}
  }else{await x.shotLog('kbd-stop')}
  console.log(a,'keyboard',f,await x.l('#note').inputValue())
 }catch(e){log.keyFailure=e.stack;console.log(a,'keyboard error',String(e).slice(0,150))}
 finally{if(x)await x.ctx.close();save(dir+'/keyboard.json',log)}
 const t={...logInit(),steps:[],path:name}
 try{
  x=await flow(b,a,desktop,dir,t,base+name);await x.shotLog('original-01-entry')
  if(await x.l('#editor .ace_content').isVisible()){
    await x.input(dot);await x.wait(1680);await x.choose('#engine select','neato');await x.wait(420);await x.act('#share');await x.wait(530);await x.shotLog('original-02-fallback')
    t.shareURL=await x.l('#shareurl').inputValue()
    if(t.shareURL.startsWith(base)){await x.ctx.close();x=await flow(b,a,desktop,dir,t,t.shareURL);await x.shotLog('original-03-opened');await x.dl('#download','original-link')
    await x.act('#editor .ace_content',{position:{x:30,y:15}});await x.p.keyboard.press('Control+a');await x.p.keyboard.press('Control+c')
    t.receiverDOT=await x.p.evaluate(()=>navigator.clipboard?.readText().catch(()=>null))}
  }
  console.log(a,'archived entry',name,t.missing,t.blocked.length,t.shareURL?.slice(0,85),t.receiverDOT===dot)
 }catch(e){t.failure=e.stack;console.log(a,String(e).slice(0,260))}
 finally{if(x)await x.ctx.close();save(dir+'/archived-share.json',t)}
}
;(async()=>{let b=await launch();for(let a of process.argv.slice(4))await adjacent(b,a,process.argv[2],process.argv[3]);await b.close()})().catch(e=>{console.error(e);process.exit(1)})
