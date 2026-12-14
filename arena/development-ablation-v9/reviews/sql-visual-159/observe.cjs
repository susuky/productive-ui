const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const {chromium} = require('playwright')
const {version: playwright} = require('playwright/package.json')
const out = __dirname
const root = path.resolve(out, '../blind')
const {entries,viewports} = JSON.parse(fs.readFileSync(path.join(root, 'comparison.json')))
const executablePath = '/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
const now = () => new Date().toISOString()
const save = (file,v) => fs.writeFileSync(path.join(out,file),JSON.stringify(v,null,2)+'\n')
const meta = {startedAt:now(),requested:{model:'gpt-6.3-astra',effort:'max'},actualHost:{model:null,effort:null,tokens:null,cost:null},playwright,executablePath,node:process.version,locale:'en-US',deviceScaleFactor:1,order:entries.map(e=>e.alias),viewports}
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.wasm':'application/wasm','.ico':'image/x-icon','.svg':'image/svg+xml','.png':'image/png'}
const server = http.createServer((req,res)=>{
  const name = new URL(req.url,'http://localhost').pathname
  if(!/^\/G(18|61)\//.test(name)) return res.writeHead(404).end()
  const file = path.join(root,name,name.endsWith('/')?'index.html':'')
  fs.readFile(file,(err,buf)=>err?res.writeHead(404).end():res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'}).end(buf))
})
const attendance = 'Attendance — 木刻', unpaid = 'Unpaid seats'
const first = 'SELECT person_id, name, paid_twd FROM confirmed_roster WHERE workshop_id = 11 ORDER BY person_id;'
const second = 'SELECT booking_id, person_id, status FROM bookings WHERE paid_twd = 0 ORDER BY booking_id;'
const names = ['opened','attendance','returned','imported']
async function observe(browser,{alias,entry},[width,height]){
  const variant = alias+'/'+width+'x'+height, folder = path.join(out,variant)
  fs.mkdirSync(folder,{recursive:true})
  const touch = width < 750
  const options = {viewport:{width,height},deviceScaleFactor:1,locale:'en-US',isMobile:touch,hasTouch:touch,acceptDownloads:true}
  let ctx,p,stage=0,role
  const start=Date.now(), data={variant,options,startedAt:now(),actions:[],scenes:[]}
  const log=(...args)=>data.actions.push([Date.now()-start,...args])
  const locate=s=>typeof s==='string'?p.locator(s):s
  async function fresh(id){
    if (ctx) {await ctx.close();log('closed',role)}
    role=id
    ctx=await browser.newContext(options)
    p=await ctx.newPage()
    p.setDefaultTimeout(5000)
    p.on('dialog',async dialog=>{log('dialog',dialog.message());await dialog.accept()})
    p.on('pageerror',e=>log('pageerror',e.message))
    log('fresh',role,entry)
    await p.goto('http://127.0.0.1:'+server.address().port+'/'+entry)
    await p.locator('#current-name').filter({hasText:'Untitled'}).waitFor({state:'visible'})
    await p.waitForTimeout(200)
  }
  async function hit(target,label){
    const l=locate(target)
    await l.waitFor({state:'visible'})
    const b=await l.boundingBox()
    log(touch?'tap':'click',label||target,[b.x,b.y,b.width,b.height].map(Math.round))
    if(touch) await l.tap()
    else await l.click()
  }
  async function choose(target,file,label){
    const [picker]=await Promise.all([p.waitForEvent('filechooser'),hit(target,label)])
    await picker.setFiles(file)
    log('choose',path.relative(path.resolve(out,'..'),file))
    await p.locator('#db-name').filter({hasText:'workshop.sqlite'}).waitFor()
  }
  async function type(target,s){
    await hit(target)
    await p.keyboard.press('Control+a')
    await p.keyboard.type(s)
    log('keyboard',target,'Ctrl+A',s)
  }
  async function properties(name,note){
    await type('#query-name',name)
    await type('#query-note',note)
    await hit('#submit-query')
    await p.locator('#current-name').filter({hasText:name}).waitFor()
  }
  async function queries(){if(touch)await hit('#browse')}
  async function switchTo(name){
    await queries()
    await hit(p.locator('#query-list button').filter({hasText:name}),name)
    await p.locator('#current-name').filter({hasText:name}).waitFor()
  }
  async function capture(blocked){
    await p.waitForTimeout(350)
    const file=String(stage+1)+'-'+names[stage]+(blocked?'-blocked':'')+'.png'
    await p.screenshot({path:path.join(folder,file),caret:'initial',fullPage:false})
    const observed=await p.evaluate(()=>{
      const el=s=>document.querySelector(s)
      const text=s=>el(s)?.innerText
      const rect=s=>el(s).getBoundingClientRect()
      const r=el('#result'),e=el('#editor'),n=el('#current-name')
      const rows=[...r.querySelectorAll('tbody tr')], ceiling=el('#result thead')?.getBoundingClientRect().bottom ?? rect('#result').top
      const floor=Math.min(innerHeight,rect('#result').bottom)
      const fullyInView=rows.filter(tr=>{
        const b=tr.getBoundingClientRect()
        return b.top>=ceiling-0.5 && b.bottom<=floor+0.5
      }).length
      return {database:text('#db-name'),name:text('#current-name'),note:text('#current-note'),sql:text('#editor'),status:text('#status'),save:text('#persistence'),dialog:el('dialog[open]')?.id??null,viewport:[innerWidth,innerHeight],documentWidth:document.documentElement.scrollWidth,editor:[e.clientHeight,e.scrollHeight,e.scrollTop],titleWidth:[n.clientWidth,n.scrollWidth],resultTop:Math.round(rect('#result').top),resultWidth:[r.clientWidth,r.scrollWidth],rows:rows.length,rowsFullyInViewVertically:fullyInView}
    })
    log('screenshot',file)
    data.scenes.push({number:stage+1,scene:names[stage],role,status:blocked?'blocked':'captured',image:variant+'/'+file,at:now(),observed})
    console.log(variant,file,observed.name,observed.status,observed.rowsFullyInViewVertically+'/'+observed.rows,'rows','results pixel widths',observed.resultWidth)
    stage++
  }
  try{
    await fresh('sender')
    if(touch) await hit('#workspace')
    await choose('#toolbar label',path.join(root,alias,'fixtures/workshop.sqlite'),'open file')
    await capture(false)
    await type('#editor',first)
    await hit('#save-query')
    await properties(attendance,'Morning roster')
    await hit('#execute')
    await capture(false)
    await queries()
    await hit('#new-query')
    await properties(unpaid,'Call back')
    await type('#editor',second)
    await switchTo(attendance)
    await hit('#editor')
    await p.keyboard.press('Control+End')
    const offset=' ORDER BY person_id;'.length
    for(let i=0;i<offset;i++) await p.keyboard.press('ArrowLeft')
    await p.keyboard.press('Backspace')
    await p.keyboard.type('2')
    log('keyboard','#editor','Ctrl+End, Left × '+offset+', Backspace, 2')
    await switchTo(unpaid)
    await switchTo(attendance)
    await capture(false)
    await hit('#workspace')
    const [download]=await Promise.all([p.waitForEvent('download'),hit('#export-workspace')])
    data.download=variant+'/'+download.suggestedFilename()
    await download.saveAs(path.join(out,data.download))
    log('download',data.download)
    await fresh('receiver')
    await hit('#workspace')
    await choose('#import-workspace',path.join(out,data.download),'Open workspace')
    await switchTo(unpaid)
    await hit('#execute')
    await capture(false)
  }catch(e){
    data.failure={step:stage+1,role,error:e.message}
    console.error(variant,data.failure)
    if(p && !p.isClosed()) try{await capture(true)}catch(err){log('capture failed',err.message)}
    while(stage<4){data.scenes.push({number:stage+1,scene:names[stage++],status:'unobserved'})}
  }finally{
    if(ctx){await ctx.close();log('closed',role)}
    data.elapsedMs=Date.now()-start
    data.finishedAt=now()
    save(variant+'/actions.json',data)
  }
}
async function main(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  let browser
  try{
    browser=await chromium.launch({headless:true,executablePath,args:['--disable-gpu']})
    meta.chromium=browser.version()
    console.log(playwright,meta.chromium)
    if(playwright!=='1.65.2'||meta.chromium!=='159.0.8154.6') throw Error('version mismatch')
    save('environment.json',meta)
    for(const entry of entries) for(const size of viewports) await observe(browser,entry,size)
  }finally{
    if(browser)await browser.close()
    await new Promise(r=>server.close(r))
    meta.finishedAt=now()
    meta.closed=true
    save('environment.json',meta)
  }
}
main().catch(e=>{console.error(e);process.exitCode=1})

