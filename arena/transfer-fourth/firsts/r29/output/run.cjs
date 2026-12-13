const { chromium } = require('playwright');
const { createServer } = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const types = {'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'};
module.exports=async test=>{
 const server=createServer((req,res)=>{
  let file = new URL(req.url,'http://localhost').pathname.replace(/^\/test\/station\//,'').replace(/\/$/,'/index.html');
  if(!/^(?:site|input\/app|output)\/[\w.-]+$/.test(file)||!fs.existsSync(file)){res.writeHead(404).end();return}
  res.writeHead(200,{'content-type':(types[path.extname(file)]||'text/plain')+';charset=utf-8'}).end(fs.readFileSync(file));
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try {
 browser=await chromium.launch({headless:true,args:['--disable-gpu']});
 const base='http://127.0.0.1:'+server.address().port+'/test/station/';
 await test({browser,base,fs,desktop:{width:1280,height:800},phone:{width:360,height:568}})
 }catch(e){console.error(e.stack); process.exitCode=1}finally{await browser?.close(); server.close()}
};
