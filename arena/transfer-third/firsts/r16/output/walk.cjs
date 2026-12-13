const fs=require('node:fs')
const {run}=require('./serve.cjs')
const assert=require('node:assert/strict')
const ids=['chicken-rice','tofu-soup','mushroom-omelet','egg-rice']
const samples=ids.map(id=>'input/samples/'+id+'.json')
const src=samples.map(x=>JSON.parse(fs.readFileSync(x,'utf8')))
const dir='output/'+process.argv[2]
fs.mkdirSync(dir,{recursive:true})
const file=(x)=>dir+'/'+x
const checks=[]
function pass(s){console.log('PASS',s);checks.push(s);fs.writeFileSync(file('checks.json'),JSON.stringify(checks,null,2))}
const act=(page,action,id)=>page.locator('[data-do='+action+']'+(id?'[data-id="'+id+'"]':'')).last()
async function download(p,action,name,id) {
 const req=p.waitForEvent('download')
 await act(p,action,id).click()
 const d=await req
 await d.saveAs(file(name))
 const text=fs.readFileSync(file(name),'utf8')
 return name.endsWith('.csv')?text:JSON.parse(text)
}
async function upload(p,x,action='import'){
 const req=p.waitForEvent('filechooser')
 await act(p,action).click()
 const chooser=await req
 await chooser.setFiles(x)
}
async function shot(p,name){await p.screenshot({path:file(name+'.png')})}
function expected(quant) {
 const grouped=new Map
 for(const [i,count] of Object.entries(quant)){
   const r=src[i]
   for(const line of r.ingredients){
    const k=line.itemId+'|'+line.unit
    if(!grouped.has(k))grouped.set(k,{...line,quantity:0})
    grouped.get(k).quantity+=line.quantity*count/r.servings
   }
 }
 return [...grouped.values()].map(o=>[o.itemId,o.name,o.variant,''+o.quantity,o.unit].join(',')).sort()
}
async function verify(p,quant,name) {
 const csv=await download(p,'csv',name+'.csv')
 const [header,...rows]=csv.trim().split(/\r?\n/)
 assert.equal(header,'itemId,name,variant,quantity,unit')
 assert.deepEqual(rows.sort(),expected(quant))
 const actual=await p.locator('.line').evaluateAll(rows=>rows.map(r=>{
  const [id,unit]=JSON.parse(r.querySelector('input').dataset.key)
  return [id,r.querySelector('strong').textContent,r.querySelector('.names span')?.textContent||'',r.querySelector('.total b').textContent,unit].join(',')
 }))
 assert.deepEqual(actual.sort(),expected(quant))
 pass(name+' full rendered list and downloaded UTF-8 CSV match '+rows.length+' independent totals')
}
run(async(b,url)=>{
 const errors=[]
 const context=async(width,height)=>{
   const ctx=await b.newContext({viewport:{width,height},hasTouch:width<=390})
   let p=await ctx.newPage()
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(3000)
   await p.goto(url+'?user=test')
   await p.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}))})
   await ctx.setOffline(true)
   return p
 }
 let p=await context(1366,850)
 try {
  await upload(p,samples.slice(0,2))
  await act(p,'add',ids[1]).waitFor()
  await upload(p,samples[2])
  await act(p,'add',ids[2]).waitFor()
  await upload(p,samples[3])
  await act(p,'add',ids[3]).waitFor()
  await shot(p,'select')
  pass('Offline imports four recipes in three file selections')
  for(const id of ids.slice(0,3))await act(p,'add',id).click()
  const soup=p.getByRole('spinbutton',{name:src[1].title+'份數'})
  await soup.fill('3');await soup.press('Enter')
  await shot(p,'desktop')
  await verify(p,[2,3,1],'desktop')
  assert.deepEqual(await download(p,'original','soup.json',ids[1]),src[1])
  assert.deepEqual(await download(p,'original','unplanned.json',ids[3]),src[3])
  pass('Native original JSON downloads of adjusted and unplanned recipes match source')
  await act(p,'remove',ids[1]).click()
  await verify(p,{0:2,2:1},'removed')
  await act(p,'plus',ids[0]).click()
  await p.reload()
  await act(p,'undo').click()
  await verify(p,[3,3,1],'undo')
  await act(p,'redo').click()
  await p.keyboard.press('Control+z')
  await verify(p,[3,3,1],'redo-undo')
  await act(p,'minus',ids[0]).click()
  await act(p,'select',ids[1]).focus()
  await p.keyboard.press('Enter')
  await p.locator('.food input').first().check()
  await p.reload()
  assert.equal(await soup.inputValue(),'3')
  assert.equal(await p.locator('.active.planned').getAttribute('data-item'),ids[1])
  assert.equal(await p.locator('.food input').first().isChecked(),true)
  const work=await download(p,'export','work.json')
  assert.deepEqual(work.recipes,src)
  assert.deepEqual(work.plan,ids.slice(0,3).map((id,i)=>({id,servings:[2,3,1][i]})))
  assert.equal(work.active,ids[1])
  pass('Undo, redo and keyboard undo preserve order, quantity, selection, independent changes, checked item and unplanned recipe through reload')
  await p.setViewportSize({width:320,height:568})
  await shot(p,'resize')
  assert.equal(await soup.isVisible(),true)
  await p.setViewportSize({width:1100,height:620})
  await shot(p,'short-desktop')
  await p.context().close()
  p=await context(320,568)
  await upload(p,file('work.json'),'open')
  const current=p.getByRole('spinbutton',{name:src[1].title+'份數'})
  await current.waitFor()
  await shot(p,'arrival')
  for(const el of [act(p,'select',ids[1]),current,act(p,'plus',ids[1]),act(p,'csv')]){
    const box=await el.boundingBox()
    assert(box&&box.y>=0&&box.y+box.height<=568&&box.x>=0&&box.x+box.width<=320)
  }
  assert.equal(await current.inputValue(),'3')
  pass('Fresh offline 320x568 workspace opens with active soup at 3, stepper and CSV visible before scrolling')
  const plus=act(p,'plus',ids[1])
  await plus.tap({position:{x:5,y:20}})
  assert.equal(await current.inputValue(),'4')
  await plus.tap({position:{x:42,y:20}})
  assert.equal(await current.inputValue(),'5')
  await verify(p,[2,5,1],'phone')
  await act(p,'work').tap()
  const next=await download(p,'export','next.json')
  assert.deepEqual(next.recipes,src)
  assert.equal(next.active,ids[1])
  assert.equal(next.plan[1].servings,5)
  await p.context().close()
  p=await context(390,680)
  await upload(p,file('next.json'),'open')
  await act(p,'select',ids[1]).waitFor()
  await shot(p,'received')
  await verify(p,[2,5,1],'second-device')
  await act(p,'select',ids[1]).tap()
  await act(p,'add',ids[3]).tap()
  await verify(p,[2,5,1,2],'add-last')
  await act(p,'remove',ids[3]).tap()
  await shot(p,'mobile-removed')
  await act(p,'undo').tap()
  await verify(p,[2,5,1,2],'undo-last')
  pass('Fresh 390px client resumes exported edit, adds previously unplanned recipe, removes and restores it')
  await p.evaluate(()=>{window.realWrite=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('quota')}})
  await act(p,'plus',ids[3]).tap()
  assert.equal(await p.locator('#save-error').isVisible(),true)
  await p.evaluate(()=>Storage.prototype.setItem=window.realWrite)
  await act(p,'retry').tap()
  await p.reload()
  await verify(p,[2,5,1,3],'retry')
  pass('Local write failure exposes retry and preserves edited quantity after successful retry and reload')
  await act(p,'work').tap()
  await upload(p,{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('bad')},'open')
  await p.locator('#alert').waitFor()
  await verify(p,[2,5,1,3],'invalid')
  await act(p,'dismiss').tap()
  await act(p,'work').tap()
  await upload(p,file('work.json'),'open')
  await act(p,'replace').click()
  await verify(p,[2,3,1],'replace')
  pass('Invalid work file leaves edits in place, valid file replaces after confirmation')
  assert.deepEqual(errors,[])
  pass('No uncaught page exceptions')
 } catch(e) {
   try{await shot(p,'failure');console.error((await p.locator('body').innerText()).slice(0,600))}catch{}
   throw e
 }
})
