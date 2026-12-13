const http=require('node:http'),fs=require('node:fs'),{chromium}=require('playwright');
module.exports=async test=>{
 const server=http.createServer((req,res)=>{
  const name=req.url.split('?')[0].replace('/custom/cal/','')||'index.html';
  if(!fs.existsSync('site/'+name)){res.writeHead(404);res.end();return}
  res.setHeader('content-type',({'js':'application/javascript','css':'text/css','svg':'image/svg+xml','html':'text/html','csv':'text/csv'})[name.split('.').pop()]+';charset=utf-8');
  res.end(fs.readFileSync('site/'+name));
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const url='http://127.0.0.1:'+server.address().port+'/custom/cal/';
 let br;
 const errors=[];
 try{
 br=await chromium.launch();
 const open=async(width=1366,height=800,touch=false)=>{
   const ctx=await br.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch});
   await ctx.route('**/*',route=>{
     if(!route.request().url().startsWith(url)){errors.push('External request: '+route.request().url());return route.abort()}
     return route.continue();
   });
   const p=await ctx.newPage();
   p.setDefaultTimeout(2700);
   p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
   await p.goto(url);
   return p;
 };
 await test(open,url);
 if(errors.length)throw Error(JSON.stringify(errors));
 }finally{await br?.close();server.close()}
};
