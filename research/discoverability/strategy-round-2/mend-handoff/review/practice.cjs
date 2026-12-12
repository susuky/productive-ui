const {run}=require('./harness.cjs')
const path=require('path'),fs=require('fs')
run(async({p,fresh,snap,save,dir,width,height,base,alias,home,origin})=>{
 if(alias==='original')return
 const guide=path.join(__dirname,process.env.INPUT||'guide',base)
 const btn=name=>p.getByRole('button',{name,exact:typeof name==='string'})
 const click=async name=>btn(name).click()
 const files=async()=>{let m=p.locator('summary').filter({hasText:/Files/}).first();if(!await m.evaluate(e=>e.parentElement.open))await m.click()}
 const get=async f=>{await files();let [dl]=await Promise.all([p.waitForEvent('download'),click(/Workspace \(\.json\)/i)]);await dl.saveAs(path.join(dir,f+'.json'))}
 const guideOpen=async()=>{await p.locator('summary,a').filter({hasText:/guide/i}).first().click()}
 const open=async file=>{
 await files()
 let [chooser]=await Promise.all([p.waitForEvent('filechooser'),click(/Open workspace/i)])
 await chooser.setFiles(path.join(guide,file+'.json'))
 await p.getByRole('dialog').waitFor();await snap(p,file+'-preview')
 await p.getByRole('dialog').getByRole('button',{name:'Open workspace'}).click()
 await snap(p,file+'-opened')
 }
 try{
 await open('sample');await get('sample-loaded')
 await guideOpen()
 if(alias==='U05'){await guideOpen();await click(/Overlaps 2/)}
 else{
  if(alias==='U07'){
  await p.locator('summary').evaluateAll(els=>els.forEach(e=>e.click()))
  await snap(p,'guide-expanded')
  await p.getByRole('link',{name:/Review overlaps/}).click()
  }else await p.getByRole('link',{name:'Fix overlaps',exact:true}).click()
 }
 await snap(p,'four')
 if(alias==='U05'){await click('Edit Clothes worth keeping');await click(/Move session to 10:45/);await click('Save')}
 else{await click(/Resolve Priya Shah overlap between Toasters/);await click('Save assignment')}
 await snap(p,'two')
 await click(/Resolve Elliot Green overlap between Chairs/);await click('Save assignment')
 await snap(p,'zero')
 await get('cleared')
 if(alias==='U02'){await guideOpen();await p.getByRole('link',{name:'Open Files in MEND'}).click();await snap(p,'deepfiles')}
 if(alias==='U07'){await guideOpen();await p.getByRole('link',{name:/Read or print/}).click();await snap(p,'rota');await p.goto(origin+home)}
 await p.context().close();p=await fresh();await p.goto(origin+home)
 await open('handover');await get('handover-loaded')
 if(alias==='U02')await click(/Resume 1 draft/)
 else if(alias==='U05')await click(/1 draft · Resume draft/)
 else await click(/Resume draft for Last fixes/)
 await snap(p,'draft')
 let n=p.getByRole('textbox',{name:/Handover notes/i})
 await n.fill(await n.inputValue()+' Box checked.')
 await click('Save note')
 await p.reload()
 await snap(p,'finished')
 await get('handover-finished')
 console.log('ok',base)
 }catch(e){let h=await snap(p,'halt');console.log(base,h.accessibility.slice(-780));throw e}
})
