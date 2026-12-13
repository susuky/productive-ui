const {chromium} = require('playwright'), http = require('node:http'), fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
module.exports=async function(run){
 const mime={'.js':'application/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'};
 const server=http.createServer((req,res)=>{
  let file=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/walk\//,'')
  if(file.endsWith('/'))file+='index.html'
  if(!/^(site|input\/app)\//.test(file)||file.includes('..')||!fs.existsSync(file)){res.writeHead(404);return res.end()}
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'text/plain'});res.end(fs.readFileSync(file))
 })
 await new Promise(cb=>server.listen(0,'127.0.0.1',cb))
 const url='http://127.0.0.1:'+server.address().port+'/walk/'
 let browser
 try{
 browser=await chromium.launch({headless:true})
 const newPage=async(width,height,opts={})=>{
 const context=await browser.newContext({viewport:{width,height},locale:'zh-TW',hasTouch:width<=500,...opts})
 const page=await context.newPage();page.setDefaultTimeout(3500)
 page.on('pageerror',e=>console.error('Page error',e))
 page.on('console',m=>{if(m.type()==='error')console.error('Console',m.text())})
 page.on('request',req=>{if(!req.url().startsWith(url)&&!req.url().startsWith('blob:')&&!req.url().startsWith('data:'))throw Error('Unexpected request '+req.url())})
 return page}
 const snap=async(page,id)=>{await page.waitForTimeout(180);await page.screenshot({path:'output/'+id+'.png'})}
 await run({browser,url:url+'site/',source:url+'input/app/',newPage,snap,fs,assert,sample:JSON.parse(fs.readFileSync('input/samples/round.json'))})
 }catch(e){console.error(e);process.exitCode=1}
 finally{await browser?.close();server.close()}
}
