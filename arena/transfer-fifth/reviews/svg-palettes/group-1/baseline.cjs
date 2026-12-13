const {fs,path,base,vp}=require('./base.cjs')
const {launch,editorContext,openEditorPage,snapshot}=require('../../judging/editor.cjs')
const site=path.resolve(base,'../../../../../arena/transfer-fifth/inputs/svg-palettes/app/dist/editor')
const dir=path.join(__dirname,process.argv[2]||('baseline-'+Date.now()))
const out=f=>path.join(dir,f)
fs.mkdirSync(dir,{recursive:true})
const record={errors:[],states:{}}
;(async()=>{
 const browser=await launch()
 try{
  for(const file of ['tags','tags-implicit']){
   const context=await editorContext(browser,site,vp[0],record.errors)
   let e=await openEditorPage(context)
   const capture=async label=>{await e.settle();record.states[file+'-'+label]=await snapshot(e.page);await e.page.screenshot({path:out(file+'-'+label+'.png')})}
   await e.open(path.join(base,'judging/fixtures',file+'.svg'),'tag')
   await e.shape('tag');await e.shape('seal',true);await capture('selected')
   await e.act('#js-se-palette [data-rgb="#007fff"]');await capture('fill')
   const n=file==='tags'?1:2
   for(let i=0;i<n;i++){await e.act('#tool_undo');await capture('undo'+(i+1))}
   for(let i=0;i<n;i++){await e.act('#tool_redo');await capture('redo'+(i+1))}
   await e.save(out(file+'.svg'),n===1?'#tool_save_as':'#tool_save');await capture('download')
   e=await openEditorPage(await editorContext(browser,site,vp[0],record.errors))
   await e.open(out(file+'.svg'),'tag')
   for(const id of ['tag','seal']){
    await e.shape(id)
    const before=await snapshot(e.page)
    await e.page.keyboard.press('ArrowRight');await e.settle()
    const after=await snapshot(e.page)
    record.states[file+'-'+id+'-before']=before;record.states[file+'-'+id+'-after']=after
    if(after.history.undo>before.history.undo){await e.act('#tool_undo');await e.settle()}
   }
  }
  for(const screen of vp.slice(1)){
   const e=await openEditorPage(await editorContext(browser,site,screen,record.errors))
   await e.open(path.join(base,'original/samples/harbor.svg'),'mainsail')
   record.states[screen[0]+'-open']=await snapshot(e.page)
   await e.shape('mainsail')
   record.states[screen[0]+'-selected']=await snapshot(e.page)
   await e.page.screenshot({path:out(screen[0]+'-selected.png')})
  }
 }finally{
  fs.writeFileSync(out('observed.json'),JSON.stringify(record,null,2))
  console.log(JSON.stringify(record.errors));await browser.close()
 }
})().catch(err=>{console.error(err);process.exitCode=1})
