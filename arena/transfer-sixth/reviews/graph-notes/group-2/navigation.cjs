const {fs,path,root,names,sizes,base,dot,E,W,save,make,logInit,launch}=require('./base.cjs'),{flow}=require('./flow.cjs')
;(async()=>{let b=await launch();for(let a of names)for(let s of [sizes[0],sizes[2]]){
 const dir=process.argv[2]+'/'+a+'-'+s[0],t={...logInit(),steps:[]};fs.mkdirSync(dir,{recursive:true})
 let infile=process.argv[3]+'/'+a+'-1440/share-url.txt'
 const x=await flow(b,a,s,dir,t,fs.readFileSync(infile,'utf8').trim())
 try{
  await x.shotLog('start');if(a=='Y34'||a=='Y28'){
   await x.act(a=='Y34'?'#nodes':'#choose')
   if(a=='Y34')await x.act('#noted')
   t.list=await x.controls();await x.shotLog('picker')
   let selector=a=='Y34'?'#node-panel button':'#chooser button',li=x.l(selector).filter({hasText:/west/}).first()
   if(await li.isVisible()){x.trace(['select','west in visible picker']);await x.click(li);await x.wait(200);await x.shotLog('via-list')}else{t.listInaccessible=true;await x.p.keyboard.press('Escape')}
  }else{
   let sel=a=='Y22'?'#node-select':'#nodes'
   t.list=await x.l(sel).evaluate(n=>[...n.options].map(o=>[o.value,o.text]));await x.choose(sel,'west');await x.wait(200);await x.shotLog('via-list')
   if(a=='Y14'){await x.act('#locate');await x.wait(300);await x.shotLog('show-in-DOT');await x.view(x.mobile?'diagram':'split');await x.act('#export');await x.shotLog('export-menu');await x.act('#export')}
  }
  t.west=await x.l('#note').inputValue();t.backToDOT=await x.p.evaluate(()=>({cursor:document.querySelector('#editor .ace_cursor')?.style.cssText,focus:document.activeElement?.ariaLabel}))
  console.log(a,s[0],t.west,t.listInaccessible,t.backToDOT.cursor)
 }catch(e){t.issue=e.stack;console.error(a,s[0],String(e).slice(0,190));await x.shot('error')}
 finally{save(dir+'/trace.json',t);await x.ctx.close()}
}await b.close()})().catch(e=>{console.error(e);process.exit(1)})
