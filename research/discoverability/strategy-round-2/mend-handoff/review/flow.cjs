const {run}=require('./harness.cjs')
const path=require('path')
const fs=require('fs')
const draft='請 Priya 在交班前核對針線盒，留給下一班。'
const finished=draft+' 已完成，交給 Marta。'
run(async({p,snap,base,save,width,height,dir,fresh,home,origin,alias})=>{
 let stage='entry',log=[]
 const inspect=async(name,img=true)=>{stage=name;let r=await snap(p,name,img)
 let data={stage:name,viewport:r.dimensions,filter:r.controls.find(c=>c.tag==='SELECT')?.value,notes:r.controls.find(c=>c.id==='notes')?.value,status:r.accessibility.split('\n').filter(x=>x.includes('status:')||x.includes('dialog ')||x.includes('Overlaps ')||x.includes('draft')||x.includes('Draft')),sessions:r.accessibility.split('\n').filter(x=>x.includes('level=3'))}
 log.push(data); save('flow.json',log);return r}
 const btn=name=>p.getByRole('button',{name,exact:typeof name==='string'})
 const click=async name=>{stage='Click '+String(name);await btn(name).click()}
 const files=async()=>{stage='Files';const t=p.locator('summary').filter({hasText:/Files/}).first();if(!await t.evaluate(e=>e.parentElement.open))await t.click()}
 const download=async(name,file)=>{await files();let [dl]=await Promise.all([p.waitForEvent('download'),click(name)]);await dl.saveAs(path.join(dir,file));log.push({file,name:dl.suggestedFilename(),bytes:fs.statSync(path.join(dir,file)).size});save('flow.json',log)}
 const workspace=async file=>download(/Workspace \(\.json\)/i,file+'.json')
 const notes=()=>process.env.TRIAL?p.locator('#notes'):p.getByRole('textbox',{name:/Handover notes/i})
 const note=async()=>{
  if(process.env.RUN1)return click('Edit notes for Clothes worth keeping')
  if(await btn(/Resume draft for Clothes worth/).count())return click(process.env.RUN2?/Resume draft for Clothes worth/:"Resume draft for Clothes worth keeping")
  await click(/notes for Clothes worth keeping/i)
  if(!await notes().isVisible()&&await btn(/Edit notes for Clothes/).count())await click(/Edit notes for Clothes/)
 }
 try{
 const entry=await inspect('01-home')
 await files();await inspect('02-files')
 await workspace('initial')
 await click(/Resolve Priya Shah overlap between Toasters/)
 await inspect('02-assignment')
 if(!process.env.FIRST){await click('Cancel');await click('Edit Toasters & kettles')}
 await inspect('03-edit')
 await click(/Move session to 11:30/)
 await inspect('04-preview',false)
 await click('Save')
 await inspect('05-saved')
 await p.getByRole('combobox',{name:'Filter by volunteer'}).selectOption({label:'Priya Shah'})
 await note()
 const value=await notes().inputValue()
 await notes().fill(value+'\n'+draft)
 await click(/Close notes|Close editor and keep draft/)
 await inspect('06-draft')
 await p.reload()
 let reload=await inspect('07-reload')
 await workspace('transfer')
 await download(/Spreadsheet \(\.csv\)/i,'draft.csv')
 await download(/Shareable schedule \(\.html\)/i,'draft.html')
 await p.context().close()
 const dest=width===1440?[390,844]:width===390?[320,568]:[390,844]
 p=await fresh(...dest)
 await p.goto(origin+home)
 await files();let [chooser]=await Promise.all([p.waitForEvent('filechooser'),click(/Open workspace/i)])
 await chooser.setFiles(path.join(dir,'transfer.json'))
 await p.waitForTimeout(220)
 let imported=await inspect('08-opened')
 if(await p.getByRole('dialog').isVisible()&&await btn(/Replace|Import|Open workspace|Continue/).count()){
  await p.getByRole('dialog').getByRole('button',{name:/Replace|Import|Open workspace|Continue/}).last().click()
  await inspect('09-confirmed')
 }
 if(!await notes().isVisible())await note()
 let resumed=await inspect('10-resumed')
 let kept=await notes().inputValue()
 log.push({original:value,draft,kept,asExpected:kept===value+'\n'+draft})
 await notes().fill(kept+' 已完成，交給 Marta。')
 await click('Save note')
 await inspect('11-finished')
 await workspace('finished')
 await download(/Spreadsheet \(\.csv\)/i,'final.csv')
 await download(/Shareable schedule \(\.html\)/i,'final.html')
 await click('Undo last change')
 await inspect('12-undo-note')
 await workspace('undo-note')
 await click('Undo last change')
 await inspect('13-undo-move')
 await workspace('undo-move')
 await p.getByRole('combobox',{name:'Filter by volunteer'}).selectOption({label:'Everyone'})
 await inspect('14-all')
 await p.reload();await inspect('15-recovered')
 for(const file of ['draft','final']){
  await p.context().setOffline(true)
  await p.goto(require('url').pathToFileURL(path.join(dir,file+'.html')).href)
  let page=await inspect('16-standalone-'+file)
  log.push({file,standalone:page.text.includes('Toasters & kettles'),newText:page.text.includes(draft)})
 }
 save('flow.json',log);console.log('DONE',base,log.filter(x=>x.kept||x.standalone))
 }catch(error){console.log('Stopped',base,stage)
 try{let info=await snap(p,'halt'); console.log(info.accessibility.slice(-1400))}catch{}
 throw error}
})
