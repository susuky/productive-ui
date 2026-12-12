const {chromium,entries,visit,save,fs,path,ROOT,OUT,dest}=require('./common.cjs')
const original=JSON.parse(fs.readFileSync(path.join(ROOT,'original','mixtures.json'),'utf8'))
const inputs={
 original,changedVolume:'125',zero:'0',high:'13',
 text:{name:'Blue wash',note:'第三桌, “海” "Azure" 🫧\nLéo 與 Mei',notes:'色彩工作坊, "晴藍"\nLéo & Mei 🖌️',concentration:'0.7234',volume:'240.1278'},
 added:{name:'Blue wash',note:'第五桌, "海"\nÉté',concentration:'1.25',volume:'64'},
 first:{name:'Fresh',note:'第一桌',concentration:'6.25',volume:'24'},
 empty:{...original,mixtures:[]},
 shortByTiny:{...original,stock:{...original.stock,available:100.099}},
 invalidStock:{...original,stock:{...original.stock,concentration:0}},
 invalidVolume:{...original,mixtures:original.mixtures.map((m,i)=>i===1?{...m,volume:0}:m)}
}
save('inputs.json',inputs)
for(const key of ['original','empty','shortByTiny','invalidStock','invalidVolume'])save('input/'+key+'.json',inputs[key])
async function work(b,e,key,cb,size=[1440,900]){
 const s=await visit(b,e,size),{alias:a,page:p,mobile,tree,snap,context,logs}=s
 const base='runs/'+a+'/',prefix=base+key+'/',click=async loc=>mobile?loc.tap():loc.click()
 const row=p.locator(a==='D09'?'#cards article':'#rows [role="group"]')
 const q=x=>p.locator(x)
 const tap=x=>click(q(x))
 const dlg=q('dialog[open]')
 const submit=()=>click(dlg.locator('#apply,#save'))
 const num=async(i,field,value,method='type')=>{
   let loc
   if(a==='D09'){
    await click(row.nth(i).locator('[data-action="'+field+'"]'))
    loc=dlg.locator('[name="'+field+'"]')
   }else loc=row.nth(i).locator('input').nth(field==='volume'?1:0)
   await click(loc)
   await p.keyboard.press('Control+a')
   if(method==='type')await p.keyboard.type(value,{delay:25})
   else await p.keyboard.insertText(value)
   if(method!=='pending')await p.keyboard.press('Enter')
   logs.push({input:{row:i+1,field,value,method}})
 }
 const fill=async data=>{
  const fields={name:'[name="name"],#name',note:'textarea',notes:'textarea',concentration:'[name="concentration"],#new-conc,#mixC',volume:'[name="volume"],#new-volume,#mixV'}
  for(const [name,value] of Object.entries(data)){
   const field=dlg.locator(fields[name])
   await click(field)
   await p.keyboard.press('Control+a')
   await p.keyboard.insertText(value)
  }
  await submit()
  logs.push({dialog:data})
 }
 const edit=async (i,data)=>{
    await click(row.nth(i).getByRole('button',{name:/^Edit /}).first())
    await fill(data)
 }
 const add=async data=>{await tap('#add');await fill(data)}
 const remove=async i=>click(row.nth(i).getByRole('button',{name:/^Remove /}))
 const get=async (name,ext='json')=>{
  const opener=mobile&&a==='D09'?'#files':a==='D05'?'#export-open':'#export'
  await tap(opener)
  const [d]=await Promise.all([p.waitForEvent('download'),tap('#'+ext)])
  const file=prefix+name+'.'+ext
  await d.saveAs(dest(file))
  logs.push({download:d.suggestedFilename(),file})
  return file
 }
 const loadFile=async (file,invalid=false)=>{
  if(mobile&&a==='D09')await tap('#files')
  const [chooser]=await Promise.all([p.waitForEvent('filechooser'),tap(mobile&&a==='D09'?'#pick':'#import')])
  await chooser.setFiles(path.join(OUT,file))
  if(a==='D09'&&!invalid)await submit()
  await p.waitForTimeout(170)
  logs.push({import:file})
 }
 const record=async (name,shot=true)=>{
  if(shot)await snap(prefix+name)
  const rows=await row.evaluateAll(elements=>elements.map(el=>({text:el.innerText,inputs:[...el.querySelectorAll('input')].map(x=>x.value)})))
  const info={event:name,tree:await tree(),visibleText:await q('body').innerText(),rows,fields:await p.locator('input:visible,textarea:visible').evaluateAll(els=>els.map(el=>({label:el.getAttribute('aria-label')||el.name||el.id,value:el.value,invalid:el.getAttribute('aria-invalid')})))}
  save(prefix+name+'.ui.json',info)
  logs.push({state:prefix+name+'.ui.json'})
 }
 const reload=async()=>{await p.reload();await p.evaluate(()=>document.fonts.ready);logs.push({reload:true})}
 try{
  await cb({a,p,dlg,click,tap,q,row,tree,snap,logs,base,prefix,get,loadFile,record,num,edit,add,remove,fill,reload,submit})
 }catch(err){
  logs.push({error:err.stack})
  console.error(a,key,err.stack)
  await record('error').catch(e=>logs.push({recordError:e.message}))
 }finally{
  save(prefix+'log.json',logs)
  await context.close()
  console.log(a,key,'downloads',logs.filter(x=>x.download).length,'errors',logs.filter(x=>x.error||x.console||x.pageerror).length)
 }
}
async function actions(b,e){
 const run=(key,cb,size)=>work(b,e,key,cb,size)
 await run('baseline',async({get,tap,record,num,reload,loadFile})=>{
   await record('initial')
   await get('initial')
   await get('initial','csv')
   await loadFile('input/original.json')
   await get('imported')
   await num(1,'volume',inputs.changedVolume)
   await record('changed')
   await get('changed')
   await get('changed','csv')
   await tap('#undo')
   await record('undo')
   await get('undo')
   await num(1,'volume',inputs.changedVolume)
   await reload()
   await record('reopened')
   await get('reopened')
   await tap('#undo')
   await record('reverted')
   await get('reverted')
 })
 await run('text',async({record,get,tap,fill,edit,num,reload})=>{
   const {notes,...mixture}=inputs.text
   await tap('#edit-plan,#editPlan,#projectName')
   await fill({notes})
   await edit(2,mixture)
   await reload()
   await record('precise')
   await get('precise')
   await get('precise','csv')
   await num(2,'concentration','1.23456')
   await record('adjusted')
   await get('adjusted')
 })
 await run('transfer',async({base,get,loadFile,reload,record})=>{
   await loadFile(base+'text/precise.json')
   await record('received')
   await reload()
   await record('reopened')
   await get('reopened')
   await get('reopened','csv')
 })
 await run('zero',async({get,num,record})=>{
   await num(1,'concentration',inputs.zero)
   await record('pureWater')
   await get('pureWater')
   await get('pureWater','csv')
 })
 for(const method of ['type','paste'])await run('high-'+method,async({get,num,record,reload})=>{
   await get('before')
   await num(1,'concentration',inputs.high,method)
   await record('invalid')
   await reload()
   await record('reopened')
   await get('reopened')
 })
 await run('add',async({get,add,remove,record,reload})=>{
   await add(inputs.added)
   await record('added')
   await get('added')
   await get('added','csv')
   await remove(4)
   await reload()
   await record('removed')
   await get('removed')
 })
 await run('empty',async({get,a,tap,record,submit,remove,reload,add})=>{
   if(a==='D05'){await tap('#clear');await submit()}
   else for(let i=3;i>=0;i--)await remove(i)
   await reload()
   await record('empty')
   await get('empty')
   await add(inputs.first)
   await record('first')
   await get('first')
 })
 await run('touch',async({loadFile,record,add,get,tap,reload})=>{
   await loadFile('input/empty.json')
   await record('empty')
   await add(inputs.first)
   await record('first')
   await get('first')
   await reload()
   await tap('#undo')
   await record('undone')
   await get('undone')
 },[320,480])
 await run('nonpositive',async({get,num,record,reload,loadFile,a,tap,p,submit,dlg})=>{
   await num(1,'volume','0')
   await record('zero-volume')
   await reload()
   await get('volume-restored')
   if(['D02','D09'].includes(a)){
    await tap('#editStock')
    await dlg.locator('input[name="concentration"]').fill('0')
    await submit()
   }else{
    await tap('#strength')
    await p.keyboard.press('Control+a')
    await p.keyboard.type('0')
    await p.keyboard.press('Enter')
   }
   await record('zero-stock')
   await reload()
   await get('stock-restored')
   for(const item of ['invalidStock','invalidVolume']){
    await loadFile('input/'+item+'.json',true)
    await record(item)
    await reload()
    await get(item)
   }
 })
 await run('tiny',async({loadFile,record,get})=>{
   await loadFile('input/shortByTiny.json')
   await record('shortage')
   await get('shortage')
 })
}
;(async()=>{
 const b=await chromium.launch({headless:true})
 save('environment.json',{browser:b.version(),playwright:require('playwright/package.json').version,node:process.version,startedAt:new Date().toISOString(),protocol:'file:',offline:true})
 try{
   const ids=(process.env.IDS||'').split(',')
   const wanted=entries.filter(x=>!ids[0]||ids.includes(x.alias))
   await Promise.all(wanted.map(e=>actions(b,e)))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
