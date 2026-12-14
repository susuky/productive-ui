const {chromium} = require('playwright'), http=require('node:http'), fs=require('node:fs'), path=require('node:path')
const project=path.resolve(__dirname,'../../../..'), docs=path.join(project,'docs')
const front='arena/transfer-eighth-study.html'
const viewports=[[1440,900],[390,640],[320,480]]
const types={'.wasm':'application/wasm','.html':'text/html','.json':'application/json','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.jpg':'image/jpeg','.jpeg':'image/jpeg','.md':'text/plain','.csv':'text/plain','.txt':'text/plain'}
function run(main){
 const server=http.createServer((req,res)=>{
  const name=decodeURIComponent(new URL(req.url,'http://127.0.0.1/').pathname)
  let file=path.resolve(docs,name.slice('/productive-ui/'.length))
  if(!name.startsWith('/productive-ui/')||!file.startsWith(docs+'/')||!fs.existsSync(file))return res.writeHead(404).end()
  if(fs.statSync(file).isDirectory()){
    if(!name.endsWith('/'))return res.writeHead(301,{Location:name+'/'}).end()
    file=path.join(file,'index.html')
    if(!fs.existsSync(file))return res.writeHead(404).end()
  }
  res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream','Content-Length':fs.statSync(file).size})
  fs.createReadStream(file).pipe(res)
 })
 server.listen(0,'127.0.0.1',async()=>{
 let browser
 try{
 browser=await chromium.launch({headless:true})
 const root='http://127.0.0.1:'+server.address().port+'/productive-ui/'
 async function open(size=viewports[0]){
  const [width,height]=size,touch=width<1000
  const ctx=await browser.newContext({viewport:{width,height},locale:'en-US',hasTouch:touch,isMobile:touch,deviceScaleFactor:1,acceptDownloads:true,permissions:['clipboard-write','clipboard-read']})
  await ctx.route('**/*',r=>r.request().url().startsWith(root)?r.continue():r.abort())
  const p=await ctx.newPage()
  p.setDefaultTimeout(4000)
  p.errors=[];p.on('pageerror',e=>{p.errors.push(e.message);console.error('pageerror',e.message)})
  return p
 }
 await main({root,open,browser,front,viewports,project,docs}) 
 }catch(e){console.error(e);process.exitCode=1}finally{await browser?.close();server.closeAllConnections();server.close()}
 })
}
module.exports={run}

