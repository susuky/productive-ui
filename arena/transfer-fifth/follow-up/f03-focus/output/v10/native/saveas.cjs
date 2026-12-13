const {main,file}=require('./base.cjs')
const {save,heading}=require('./save.cjs')
main(async({start,w,write,mobile})=>{
 const e=await start(),{p,open,act,key,snapshot,shot,settle}=e
 const collect=async name=>{
  const before=await heading(p)
  await snap(name)
  await act('#main_button')
  const d=p.waitForEvent('download',{timeout:4000}).catch(()=>null)
  await act('#tool_save')
  const first=await d
  if(first)await first.saveAs(file(w+'-'+name+'.svg'))
  await p.locator('#tool_save').waitFor({state:'hidden'})
  const after=await heading(p)
  await shot(name+'-after')
  const second=await save(e,file(w+'-'+name+'-saveas.svg'))
  write(name,before,first?.suggestedFilename(),after,second,await heading(p))
 }
 const snap=async name=>{await shot(name);await snapshot(name)}
 await open('A.svg','box')
 await collect('a')
 await act('#main_button');const pick=p.waitForEvent('filechooser').catch(()=>null);await act('#tool_open')
 const ok=p.getByRole('dialog').getByRole('button',{name:'Ok',exact:true})
 if(await ok.isVisible()){if(mobile)await ok.tap();else await ok.click()}
 await (await pick).setFiles('B.svg')
 await p.locator('#svgcontent #ring').waitFor();await settle()
 await collect('b')
 await act('#tool_undo');await collect('undo')
 await act('#tool_redo');await collect('redo')
})
