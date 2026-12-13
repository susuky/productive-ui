const p=require('path'),fs=require('fs'),{launch,screens,editorContext,openEditorPage,snapshot}=require('../../judging/editor.cjs')
;(async()=>{
const dir=p.resolve(__dirname,process.argv[2]||'baseline-edits-replay'),lg={states:{},errors:[]},site=p.resolve(__dirname,'../../original/app/dist/editor')
fs.mkdirSync(dir,{recursive:true})
const browser=await launch()
try{
 const A=await editorContext(browser,site,screens[0],lg.errors),r=await openEditorPage(A)
 await r.open(p.resolve(__dirname,'../../judging/fixtures/tags.svg'),'tag')
 for(const id of ['tag','seal']){
  await r.shape(id);lg.states['selected-'+id]=await snapshot(r.page);await r.page.screenshot({path:p.join(dir,id+'-selected.png')})
  await r.page.keyboard.press('ArrowRight');await r.page.waitForTimeout(120)
  const m=lg.states['moved-'+id]=await snapshot(r.page);await r.page.screenshot({path:p.join(dir,id+'-moved.png')})
  if(m.history.undo>1){await r.act('#tool_undo');await r.page.waitForTimeout(70);lg.states['restored-'+id]=await snapshot(r.page);await r.page.screenshot({path:p.join(dir,id+'-restore.png')})}
 }
 await r.page.close()
 const fresh=await openEditorPage(A)
 lg.states['direct-tab-after-close']=await snapshot(fresh.page)
 await fresh.page.screenshot({path:p.join(dir,'direct-tab.png')})
 await A.close()
}finally{
 fs.writeFileSync(p.join(dir,'edits.json'),JSON.stringify(lg,null,2))
 for(const [key,s] of Object.entries(lg.states))console.log(key,s.history,s.shapes.tag?.bbox,s.shapes.seal?.bbox)
 await browser.close()
}
})()
