const {chromium}=require('playwright'),http=require('node:http'),path=require('node:path'),fs=require('node:fs');
module.exports=async run=>{
 const site=path.resolve('site')
 const server=http.createServer((req,res)=>{
   const url=new URL(req.url,'http://localhost')
   const name=path.resolve(site,'.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''))
   if(!name.startsWith(site+'/')||!fs.existsSync(name)){res.writeHead(404);res.end();return}
   res.setHeader('Content-Type',({'html':'text/html','css':'text/css','js':'application/javascript','woff2':'font/woff2','json':'application/json','pdf':'application/pdf','jpg':'image/jpeg'})[name.split('.').pop()]||'application/octet-stream')
   fs.createReadStream(name).pipe(res)
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 let browser
 try{
   browser=await chromium.launch({headless:true,args:['--disable-gpu']})
   await run(browser,'http://127.0.0.1:'+server.address().port+'/productive-ui/apps/area-studio/')
 }finally{await browser?.close();server.close()}
}
