const http=require('node:http'),fs=require('node:fs/promises'),path=require('node:path');
const {chromium}=require('playwright');
module.exports=async function test(callback){
 const server=http.createServer(async(req,res)=>{
   const match=/^\/(desk\/v1|original)\/([\w.\-]*)$/.exec(req.url);
   if(!match){res.writeHead(404);res.end();return}
   const file=match[2]||'index.html',root=match[1]==='original'?'input/app/':'site/';
   try{
     const content=await fs.readFile(root+file);
     res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.css':'text/css','.js':'text/javascript','.json':'application/json'}[path.extname(file)]});
     res.end(content);
   }catch{res.writeHead(404);res.end()}
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 let b;
 try{
   const url='http://127.0.0.1:'+server.address().port;
   b=await chromium.launch({headless:true});
   await callback(b,url+'/desk/v1/',url+'/original/');
 }finally{await b?.close();server.close()}
};
