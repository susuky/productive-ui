const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const root=path.resolve(__dirname,'../..'), output=process.env.ROOM_OUT?path.resolve(process.env.ROOM_OUT):__dirname
const aliases=require(path.join(root,'comparison.json')).groups.find(g=>g.group===3).entries.map(e=>e.alias)
const sizes=require(path.join(root,'review.json')).viewports, fixture=path.join(root,'original','samples','evening-shift.json')
const seed=JSON.parse(fs.readFileSync(fixture)), edit='補杯子，剩 3 個\n窗邊 🌿'
function file(name){const f=path.join(output,name);fs.mkdirSync(path.dirname(f),{recursive:true});return f}
function write(name,data){fs.writeFileSync(file(name),typeof data==='string'?data:JSON.stringify(data,null,2)+'\n')}
async function run(method){
 const server=http.createServer((req,res)=>{
  const uri=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1),f=path.join(root,uri)
  if(![...aliases,'original'].includes(uri.split('/')[0])||!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'})[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 let browser
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||undefined,args:['--disable-gpu']})
  async function open(alias,[width,height],migration=false){
   const phone=width<800,context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,locale:'zh-TW',hasTouch:phone,isMobile:phone,acceptDownloads:true})
   let page=await context.newPage();const url='http://127.0.0.1:'+server.address().port+'/'+alias+'/index.html'
   const label=alias+'-'+width+'x'+height, events=[]
   page.setDefaultTimeout(2800)
   page.on('dialog',async d=>{events.push({kind:d.type(),message:d.message(),accepted:true});await d.accept()})
   page.on('pageerror',e=>events.push({error:String(e)}))
   await context.setOffline(false)
   if(migration){await page.goto(new URL('original/samples/evening-shift.json',url.replace(alias+'/index.html','')).toString());await page.evaluate(data=>localStorage.setItem('room-ledger/v1',JSON.stringify(data)),seed)}
   await page.goto(url);await stable();await context.setOffline(true)
   async function reopen(){
    await page.close()
    await context.setOffline(false)
    page=await context.newPage()
    page.setDefaultTimeout(2800)
    page.on('dialog',async d=>{events.push({kind:d.type(),message:d.message(),accepted:true});await d.accept()})
    page.on('pageerror',e=>events.push({error:String(e)}))
    await page.goto(url);await stable();await context.setOffline(true)
    this.page=page
   }
   async function stable(){await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(320)}
   async function snap(s){await stable();await page.screenshot({path:file(s+'.png')});write(s+'.txt',await page.locator('body').ariaSnapshot())}
   return {page,reopen,context,phone,label,alias,stable,events,snap,close:async()=>context.close()}
  }
  await method(open)
 }finally{await browser?.close();server.closeAllConnections();server.close()}
}
module.exports={aliases,sizes,run,file,write,seed,fixture,root,edit}

