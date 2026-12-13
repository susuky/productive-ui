const p=require('path'),fs=require('fs'),{launch,screens,editorContext,openEditorPage,snapshot}=require('../../judging/editor.cjs')
;(async()=>{
const dest=p.resolve(__dirname,process.argv[2]||'arrow-replay'),browser=await launch()
try{
for(const a of ['original','Z02','Z04','Z36','Z30']){
 const dir=p.join(dest,a),site=p.resolve(__dirname,'../..',a==='original'?'original/app/dist/editor':a),lg={states:{},errors:[]}
 fs.mkdirSync(dir,{recursive:true})
 const A=await editorContext(browser,site,screens[0],lg.errors),r=await openEditorPage(A)
 const cap=async k=>{await r.settle();const s=lg.states[k]=await snapshot(r.page);s.focus=await r.page.evaluate(()=>{let t=document.activeElement;while(t.shadowRoot?.activeElement)t=t.shadowRoot.activeElement;return t.localName+'#'+t.id});await r.page.screenshot({path:p.join(dir,k+'.png')});return s}
 await r.open(p.resolve(__dirname,'../../judging/fixtures/tags.svg'),'tag')
 for(const id of ['tag','seal','ribbon','pin']){
  await r.shape(id);const before=await cap(id+'-selected')
  await r.page.keyboard.press('ArrowRight');await r.page.waitForTimeout(120)
  let m=await cap(id+'-one')
  if(m.history.undo===before.history.undo){
   await r.page.waitForTimeout(650);await r.page.keyboard.press('ArrowRight');await r.page.waitForTimeout(120);m=await cap(id+'-second')
  }
  if(m.history.undo>before.history.undo){await r.act('#tool_undo');await r.page.waitForTimeout(70);await cap(id+'-restored')}
 }
 await A.close()
 fs.writeFileSync(p.join(dir,'edits.json'),JSON.stringify(lg,null,2))
 console.log(a,Object.entries(lg.states).filter(([k])=>k.endsWith('one')||k.endsWith('second')).map(([k,v])=>k+':'+v.history.undo+' '+v.focus).join('; '))
}
}finally{await browser.close()}
})()
