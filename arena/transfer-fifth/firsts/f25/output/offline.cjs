const {start,fs,path,chromium,launch}=require('./common.cjs')
const assert=require('node:assert/strict')
const tag=process.argv[2]
const profile=path.resolve('output/'+tag+'-temporary')
const {pathToFileURL}=require('url')
start(async(browser,url,server)=>{
 const boot=async offline=>chromium.launchPersistentContext(profile,{...launch,viewport:{width:390,height:670},offline})
 let c=await boot(false)
 const open=async(c,url)=>{
  const p=c.pages()[0]||await c.newPage()
  p.setDefaultTimeout(4600)
  const resp=await p.goto(url)
  return {p,resp,act:s=>p.locator(s).click(),fill:(s,v)=>p.locator(s).fill(v)}
 }
 try{
  const {p,act,fill}=await open(c,url)
  await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
  await c.setOffline(true)
  await act('[data-part=case] .nom')
  await fill('#in-nominal','32.123')
  await act('#editForm [type=submit]')
  await act('#save')
  await fill('#versionName','Cold return')
  await act('#saveVersion [type=submit]')
  console.log('Original instance saved while offline, scope',url)
 }finally{await c.close()}
 await browser.close()
 await new Promise(resolve=>server.close(resolve))
 c=await boot(true)
 const fn='output/'+tag+'-offline.json'
 try{
  const {p,act,fill,resp}=await open(c,url)
  assert(resp.fromServiceWorker())
  await act('#compare')
  assert.equal(await p.locator('#base option:checked').textContent(),'Cold return')
  await act('.dialogActions [data-close]')
  await act('[data-part=spacer]')
  await fill('#in-upper','45')
  await act('#editForm [type=submit]')
  await p.reload()
  await act('#export')
  const [d]=await Promise.all([p.waitForEvent('download'),act('[data-format=json]')])
  await d.saveAs(fn)
  const saved=JSON.parse(fs.readFileSync(fn))
  const source=JSON.parse(fs.readFileSync('input/cover.json'))
  source.dimensions[0].nominal=32.123
  source.dimensions[3].upper=45
  assert.deepEqual(saved,source)
  console.log('Stopped server and browsers, cold offline restart from SW, version, edit, reload, complete JSON passed.')
 }finally{await c.close();fs.rmSync(profile,{recursive:true,force:true})}
 const other=await chromium.launch(launch)
 try{
 const {p,act,fill}=await open(await other.newContext({offline:true}),pathToFileURL(path.resolve('site/index.html')).href)
 await act('#files')
 await p.locator('#jsonFile').setInputFiles(fn)
 await p.waitForFunction(()=>!document.querySelector('dialog[open]'))
 await act('[data-part=spacer]')
 assert.equal(await p.locator('#in-upper').inputValue(),'45')
 await fill('#in-nominal','60')
 await act('#editForm [type=submit]')
 await p.reload()
 assert((await p.locator('[data-part=spacer] .nom').innerText()).includes('60'))
 console.log('A fresh offline file client imported JSON, edited, reloaded.')
 }finally{await other.close()}
})
