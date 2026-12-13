const http=require('node:http'), fs=require('node:fs'), {chromium}=require('playwright');
module.exports=async (fn,src='site')=>{
 const server=http.createServer((req,res)=>{
 const name=req.url.split('/').at(-1)||'index.html';
 if(!['app.js','index.html','sample.json','style.css'].includes(name)){res.writeHead(404);return res.end()}
 res.setHeader('content-type',{'js':'application/javascript','css':'text/css','html':'text/html','json':'application/json'}[name.split('.').at(-1)]+'; charset=utf-8');
 res.end(fs.readFileSync(src+'/'+name))});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/desktop/labels/';
 let b;try{
 b=await chromium.launch({headless:true,args:['--disable-gpu']});
 const open=async(width,height,touch=width<=600)=>{
 const context=await b.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch});
 const p=await context.newPage();p.setDefaultTimeout(3500);
 p.on('pageerror',e=>console.log(e.message));
 await p.goto(url);await p.waitForSelector('#paper [data-id]');
 return p};
 await fn(open,url,b);
 }finally{if(b)await b.close();server.close()}
}
