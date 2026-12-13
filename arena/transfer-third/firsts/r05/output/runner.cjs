const { chromium } = require('playwright'), fs = require('node:fs'), http = require('node:http'), path = require('node:path')
const root = process.cwd()
module.exports = async function run(scenario, dir='site'){
 const server = http.createServer((req,res)=>{
   const request = new URL(req.url, 'http://local').pathname
   const f = path.join(root,dir,request.slice('/work/desk/'.length)||'index.html')
   if(!request.startsWith('/work/desk/')||!f.startsWith(path.join(root,dir))||!fs.existsSync(f)){res.writeHead(404); res.end();return}
   res.setHeader('Content-Type',({'.css':'text/css','.js':'text/javascript','.html':'text/html','.svg':'image/svg+xml','.json':'application/json'})[path.extname(f)]||'application/octet-stream')
   res.end(fs.readFileSync(f))
 })
 let browser
 try{
   await new Promise(r=>server.listen(0,'127.0.0.1', r))
   const url = 'http://127.0.0.1:'+server.address().port+'/work/desk/'
   browser = await chromium.launch({headless:true})
   const page = await browser.newPage({viewport:{width:1240,height:800},acceptDownloads:true})
   page.setDefaultTimeout(2600);page.on('pageerror',e=>console.error('PAGEERR',e.stack)); page.on('console',msg=>{if(msg.type()==='error')console.error('Console:',msg.text())})
   await page.goto(url); await scenario(page,url,browser)
 }catch(e){console.error(e);process.exitCode=1}
 finally{if(browser)await browser.close();server.close()}
}
