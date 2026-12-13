const {chromium}=require('playwright'), fs=require('node:fs'), http=require('node:http'), path=require('node:path');
const root=path.resolve('site');
async function run(work){
 const server=http.createServer((req,res)=>{
 let url=new URL(req.url, 'http://localhost'), filename=url.pathname.slice('/tools/fit/'.length)||'index.html';
 if(!url.pathname.startsWith('/tools/fit/')||!fs.existsSync(path.join(root,filename))) {res.writeHead(404);res.end();return}
 res.setHeader('Content-Type', ({html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml'})[filename.split('.').pop()]+';charset=UTF-8');res.end(fs.readFileSync(path.join(root,filename)))
 }).listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
 let b;try{
 b=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-gpu']})
 await work(b, 'http://127.0.0.1:'+server.address().port+'/tools/fit/')
 }finally{await b?.close();server.close()}
}
module.exports=run;
