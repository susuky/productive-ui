const {chromium} = require('playwright'), fs = require('fs'), path=require('path')
module.exports=async function(task,root='site'){
 const base=path.resolve(root)
 const srv = require('http').createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost')
 if(!url.pathname.startsWith('/workspace/'))return res.writeHead(404).end()
 const file=path.resolve(base,url.pathname.slice(11)||'index.html')
 if(!file.startsWith(base+'/') || !fs.existsSync(file))return res.writeHead(404).end()
 res.setHeader('Content-Type',({'.js':'application/javascript','.css':'text/css','.html':'text/html'})[path.extname(file)]||'text/plain')
 res.end(fs.readFileSync(file))
 })
 await new Promise(r=>srv.listen(0,'127.0.0.1',r))
 let b
 try{
 b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu']})
 await task(b,'http://127.0.0.1:'+srv.address().port+'/workspace/')
 }finally{await b?.close();srv.close()}
}
