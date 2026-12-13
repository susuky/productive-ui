const {chromium}=require('playwright');
const fs=require('node:fs/promises');
const http=require('node:http');
module.exports=async function run(test){
 const server=http.createServer(async (req,res)=>{
  const path=req.url.replace(/^\/nested\//,'').replace(/\/$/,'/index.html');
  const ext=path.split('.').pop();
  if(!/^(input|site)\/[a-z.]+$/.test(path)){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',({'js':'text/javascript','html':'text/html','json':'application/json','css':'text/css'})[ext]+'; charset=UTF-8');
  try{res.end(await fs.readFile(path))} catch {res.writeHead(404);res.end()}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/nested/';
 let browser;
 try{browser=await chromium.launch({headless:true,args:['--disable-gpu']});await test(browser,url)}
 finally{await browser?.close();server.close();}
}
