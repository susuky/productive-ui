const {run}=require('./harness.cjs'),path=require('path')
run(async({p,alias,fresh,dir,save,snap,origin,home,base})=>{
 const btn=name=>p.getByRole('button',{name,exact:typeof name==='string'})
 const files=async()=>{const m=p.locator('summary').filter({hasText:/Files/}).first();if(!await m.evaluate(e=>e.parentElement.open))await m.click()}
 const open=async f=>{
 await files()
 let [chooser]=await Promise.all([p.waitForEvent('filechooser'),btn(/Open workspace/i).click()])
 await chooser.setFiles(f);await p.waitForTimeout(160)
 if(await p.getByRole('dialog').isVisible())await p.getByRole('dialog').getByRole('button',{name:'Open workspace'}).click()
 }
 let input=process.env.INPUT||(alias==='U05'?'run3':'run2')
 const src=path.join(__dirname,input,base,'transfer.json')
 await open(src)
 await btn('Overlaps 1').click()
 await snap(p,'filtered')
 await files();let [dl]=await Promise.all([p.waitForEvent('download'),btn(/Workspace \(\.json\)/i).click()])
 await dl.saveAs(path.join(dir,'filtered.json'))
 await p.context().close()
 p=await fresh(390,844);await p.goto(origin+home)
 await open(path.join(dir,'filtered.json'))
 await p.reload()
 let r=await snap(p,'incoming')
 let visible=await btn(/Resume/i).count(),found=await btn(/draft/i).count()
 if(found)await btn(/draft/i).first().click()
 else{await btn('Overlaps 1').click();await snap(p,'unfiltered');await btn('Resume draft for Clothes worth keeping').click()}
 let resumed=await snap(p,'resumed')
 let data={draftControls:found,resumeControls:visible,extraFilterAction:!found,visibleDraft:await p.getByRole('textbox',{name:/Handover notes/}).inputValue()}
 save('result.json',data);console.log(alias,data)
})
