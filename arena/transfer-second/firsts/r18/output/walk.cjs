const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path')
module.exports=async function(work){
const server=http.createServer((req,res)=>{
  const file=path.join('site',decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/app\//,'')||'index.html')
  if(!fs.existsSync(file)||fs.statSync(file).isDirectory()||!file.startsWith('site/')){res.writeHead(404);res.end();return}
  res.setHeader('content-type',({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res)
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
let browser
try{
  browser=await chromium.launch({headless:true,args:['--disable-gpu','--no-sandbox']})
  const url='http://127.0.0.1:'+server.address().port+'/app/'
  await work(browser,url)
}finally{await browser?.close();server.closeAllConnections();server.close()}
}
