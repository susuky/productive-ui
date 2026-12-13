const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright')
const base=path.resolve('.')
const out=part=>path.join(base,'output',part)
const shot=async(page,label)=>page.screenshot({path:out(label+'.png'),animations:'disabled'})
async function run(task){
  const server=http.createServer((req,res)=>{
    const file=path.join(base,decodeURI(req.url.split('?')[0]).replace(/^\/nested\//,'').replace(/\/$/,'/index.html'))
    if(!file.startsWith(base+'/site/')&&!file.startsWith(base+'/input/app/'))return res.writeHead(403).end()
    fs.readFile(file,(err,d)=>err?res.writeHead(404).end():res.writeHead(200,{'Content-Type':({'.css':'text/css','.js':'text/javascript','.html':'text/html','.woff2':'font/woff2','.png':'image/png'})[path.extname(file)]||'text/plain'}).end(d))
  })
  await new Promise(res=>server.listen(0,'127.0.0.1',res))
  const url='http://127.0.0.1:'+server.address().port+'/nested/'
  const browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--no-sandbox']})
  const page=async(width=1280,height=760,route='site/')=>{
    const context=await browser.newContext({viewport:{width,height},hasTouch:width<=400,acceptDownloads:true,permissions:['clipboard-read','clipboard-write']})
    const p=await context.newPage()
    p.setDefaultTimeout(4500)
    p.on('pageerror',err=>console.log('Page error:',err.message))
    p.on('dialog',dlg=>dlg.accept())
    await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
    await p.goto(url+route);await p.locator('.CodeMirror').waitFor({state:'attached'});return p
  }
  try{await task({page,browser,url})}catch(e){
    process.exitCode=1;console.error(e)
    for(const [i,c] of browser.contexts().entries())for(const p of c.pages()) await shot(p,'failed-'+Date.now()+'-'+i).catch(console.error)
  }finally{await browser.close();server.close()}
}
async function paste(p,txt){
  await p.locator('.CodeMirror').click()
  await p.keyboard.press('Control+a')
  await p.evaluate(t=>navigator.clipboard.writeText(t),txt)
  await p.keyboard.press('Control+v')
  await p.waitForTimeout(100)
}
async function download(p,id,label){
  const [d]=await Promise.all([p.waitForEvent('download'),p.locator(id).click()])
  await d.saveAs(out(label));return fs.readFileSync(out(label),'utf8')
}
module.exports={run,shot,paste,out,download}
