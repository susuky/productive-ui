const {chromium} = require('playwright');
const fs=require('fs'),path=require('path'),http=require('http');
process.chdir(__dirname);
exports.launch = async (body)=>{
 const base=path.resolve('site/docs');
 const server=http.createServer((req,res)=>{
   let name=new URL(req.url,'http://localhost').pathname;
   let file=path.join(base,name);
   if(name.endsWith('/')) file+='index.html';
   if(!file.startsWith(base+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
   res.setHeader('Content-Type',({'js':'text/javascript','css':'text/css','html':'text/html','woff2':'font/woff2','json':'application/json','png':'image/png'})[file.split('.').pop()]||'application/octet-stream');
   fs.createReadStream(file).pipe(res);
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const url='http://127.0.0.1:'+server.address().port+'/apps/mend/';
 const browser=await chromium.launch({headless:true});
 try{await body({url,browser})}finally{await browser.close();server.closeAllConnections();server.close()}
};
exports.snap=(page, file)=>page.screenshot({path:'screens/'+file+'.png',animations:'disabled'});
exports.dump=(file,data)=>fs.writeFileSync('raw/'+file+'.json',JSON.stringify(data,null,2));
exports.storage=async page=>page.evaluate(()=>({local:{...localStorage},session:{...sessionStorage}}));
exports.aria=async page=>page.locator('body').ariaSnapshot();
