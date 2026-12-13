const {chromium}=require('playwright'), http=require('node:http'),fs=require('node:fs');
module.exports=async work=>{
const server=http.createServer((req,res)=>{
const path=req.url.split('?')[0].replace('/test/nested/','/site/').replace(/^\//,'').replace(/\/$/,'/index.html');
if(!/^(input\/app|site|output)\/[\w.-]+$/.test(path)||!fs.existsSync(path)){res.writeHead(404);return res.end()}
res.setHeader('Content-Type',({svg:'image/svg+xml',js:'application/javascript',html:'text/html',css:'text/css',json:'application/json'})[path.split('.').pop()]+'; charset=utf-8');res.end(fs.readFileSync(path))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{browser=await chromium.launch({headless:true});const origin='http://127.0.0.1:'+server.address().port;
await work({browser,origin,site:origin+'/test/nested/',before:origin+'/input/app/',fs})}
finally{await browser?.close();server.close()}
}
