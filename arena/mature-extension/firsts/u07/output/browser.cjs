const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const {chromium} = require('playwright')
const root = path.resolve(__dirname, '..')
const save = (name, data) => fs.writeFileSync(path.join(__dirname, name), typeof data==='string' ? data : JSON.stringify(data, null,2))
const read = name => fs.readFileSync(path.resolve(root, name), 'utf8')
const photo = (p,name) => p.screenshot({path: path.join(__dirname, name+'.png'),animations:'disabled'})
async function run(callback, variant='site'){
 const site = path.resolve(root,variant)
 const server = http.createServer((req,res)=>{
   const filename = new URL(req.url,'http://localhost').pathname.replace(/^\/notes\//,'')
   const target = path.resolve(site,filename||'index.html')
   if (!target.startsWith(site+'/') || !fs.existsSync(target) || !fs.statSync(target).isFile()) {res.writeHead(404);res.end();return}
   const types = {html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',woff2:'font/woff2',png:'image/png'}
   res.writeHead(200,{'Content-Type':types[path.extname(target).slice(1)]||'application/octet-stream'})
   fs.createReadStream(target).pipe(res)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url = 'http://127.0.0.1:'+server.address().port+'/notes/'
 let browser
 try{
   browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
   const page = async(width=1366,height=768,mobile=false)=>{
     const context = await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile, ...(mobile ? {userAgent:'Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Mobile Safari/537.36'}:{})})
     const p=await context.newPage()
     p.on('pageerror', e=>console.error('pageerror', e.message))
     p.on('dialog', dialog=>dialog.type()==='beforeunload'?dialog.accept():dialog.dismiss())
     p.setDefaultTimeout(3500)
     await p.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort())
     await p.goto(url); await p.evaluate(()=>document.fonts.ready)
     return p
   }
   await callback({browser,page,url})
 }finally{
   if (browser) await browser.close()
   server.close()
 }
}
module.exports={run,save,photo,read}
