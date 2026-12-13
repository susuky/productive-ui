const { chromium }=require('playwright'), fs=require('fs'), http=require('http')
exports.exercise=async function(run){
 const server=http.createServer((req,res)=>{
   let name=req.url.split('/').pop()||'index.html';
   if(!/^[a-z]+\.(html|js|css)$/.test(name)||!fs.existsSync('site/'+name))return res.writeHead(404).end()
   res.setHeader('Content-Type',({'html':'text/html','css':'text/css','js':'application/javascript'})[name.split('.')[1]]+'; charset=utf-8')
   res.end(fs.readFileSync('site/'+name))
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 let b
 try{
   b=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--no-sandbox']})
   await run(b,'http://127.0.0.1:'+server.address().port+'/station/gap/')
 }finally{await b?.close();server.close()}
}
