const {chromium}=require('playwright')
const fs=require('node:fs/promises')
const http=require('node:http')
module.exports=async function run(test){
const server=http.createServer(async(req,res)=>{
 const files={'/':'index.html','/app.js':'app.js','/workspace.css':'workspace.css'}
 const name=req.url.replace(/^\/local\/docs\/site/,'')
 const file=files[name]||(/^\/vendor\/jsoneditor\/dist\/(jsoneditor.min.(css|js)|img\/jsoneditor-icons.svg)$/.test(name)&&name)
 if(!file){res.writeHead(404);res.end();return}
 const types={'html':'text/html','js':'text/javascript','css':'text/css','svg':'image/svg+xml'}
 const content=await fs.readFile('site/'+file)
 res.writeHead(200,{'Content-Type':types[file.split('.').at(-1)]+';charset=utf-8'})
 res.end(content)
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
let browser
try {
browser=await chromium.launch({args:['--disable-gpu']})
const make=async(width,height,mobile=false,local=false)=>{
 const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,acceptDownloads:true})
 p.setDefaultTimeout(3000)
 p.on('pageerror',e=>{console.log('PAGEERROR',e.stack);process.exitCode=1})
 p.on('console',m=>{if(m.type()==='error')console.log('console',m.text())})
 if(local)await p.context().setOffline(true)
 await p.goto(local?'file://'+process.cwd()+'/site/index.html':'http://127.0.0.1:'+server.address().port+'/local/docs/site/')
 p.snap=async name=>{await p.waitForTimeout(100);await p.screenshot({path:'output/'+name+'.png'})}
 p.downloadFile=async(id,path)=>{
  const [file]=await Promise.all([p.waitForEvent('download'),p.locator('#'+id).click()])
  await file.saveAs('output/'+path)
  return JSON.parse(await fs.readFile('output/'+path,'utf8'))
 }
 return p
}
await test(make)
} finally{if(browser)await browser.close();server.close()}
}
