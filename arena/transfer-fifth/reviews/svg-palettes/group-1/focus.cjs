const {fs,path,base,aliases,vp}=require('./base.cjs')
const {launch,editorContext,openEditorPage,snapshot}=require('../../judging/editor.cjs')
const baseline=path.resolve(base,'../../../../../arena/transfer-fifth/inputs/svg-palettes/app/dist/editor')
const dir=path.join(__dirname,process.argv[2]||('focus-'+Date.now()))
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const browser=await launch()
 try{for(const alias of ['baseline',...aliases]){
  const record={errors:[],states:{}}
  const context=await editorContext(browser,alias==='baseline'?baseline:path.join(base,alias),vp[0],record.errors)
  const e=await openEditorPage(context),p=e.page
  async function capture(label){
   await e.settle()
   const data=await snapshot(p)
   data.active=await p.evaluate(()=>{let node=document.activeElement;while(node.shadowRoot?.activeElement)node=node.shadowRoot.activeElement;return [node.tagName,node.id,node.title]})
   record.states[label]=data
   console.log(alias,label,data.active,data.selected,data.shapes.seal.bbox,data.history.undo)
   await p.screenshot({path:path.join(dir,alias+'-'+label+'.png')})
   return data
  }
  await e.open(path.join(base,'judging/fixtures/tags.svg'),'tag')
  await e.shape('tag');await p.keyboard.press('ArrowRight');await capture('nudge-tag')
  await e.act('#tool_undo');await e.settle()
  await e.shape('seal');await capture('before-arrow');await p.keyboard.press('ArrowRight')
  const after=await capture('after-arrow')
  const [x,y,w,h]=after.shapes.seal.screen
  await p.mouse.move(x+w/2,y+h/2);await p.mouse.down();await p.mouse.move(x+w/2+12,y+h/2,{steps:8});await p.mouse.up();await p.waitForTimeout(180)
  await capture('after-drag')
  await e.shape('ribbon');await p.keyboard.press('ArrowRight');await capture('ribbon-arrow')
  fs.writeFileSync(path.join(dir,alias+'.json'),JSON.stringify(record,null,2))
  await context.close()
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
