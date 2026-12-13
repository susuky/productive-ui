const { chromium } = require("playwright")
const fs = require("node:fs"), p = require('node:path'), http=require("node:http")
const out=__dirname
function save(file,d){fs.writeFileSync(p.join(out,file),typeof d==='string'?d:JSON.stringify(d,null,2))}
const doc=p.resolve('docs')
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'}
async function run(fn){
 let b
 const host=http.createServer((req,res)=>{let x=decodeURI(new URL(req.url,'http://localhost').pathname).replace(/^\/productive-ui\//,'/');let f=p.join(doc,x,x.endsWith('/')?'index.html':''); if(f.startsWith(doc+'/')&&fs.existsSync(f)&&fs.statSync(f).isFile()){res.setHeader('content-type',mime[p.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)}else {res.writeHead(404);res.end()}})
 await new Promise(r=>host.listen(0,"127.0.0.1",r))
 const base="http://127.0.0.1:"+host.address().port+"/productive-ui/arena/"
 try{
  b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--disable-gpu']})
  await fn({b,out,p,fs,base,save})
 }finally{if(b)await b.close(); host.closeAllConnections();host.close()}
}
module.exports=run
