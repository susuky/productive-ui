const http = require("http"), fs = require("fs"), path = require("path"), {chromium} = require("playwright");
module.exports=async run=>{
 const s=http.createServer((req,res)=>{
   const file=path.join(__dirname,"../site",req.url.slice("/local/reed/".length)||"index.html");
   if(!fs.existsSync(file))return res.writeHead(404).end();
   res.setHeader("Content-Type",({".svg":"image/svg+xml",".css":"text/css",".js":"text/javascript",".html":"text/html",".json":"application/json"})[path.extname(file)]||"text/plain");
   res.end(fs.readFileSync(file))
 });
 await new Promise(r=>s.listen(0,"127.0.0.1",r));
 const root='http://127.0.0.1:'+s.address().port+'/local/reed/';
 let browser;
 try{
 browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
 async function open(width,height){
 const context=await browser.newContext({viewport:{width,height},locale:'en-US',isMobile:width<=390,hasTouch:width<=390,deviceScaleFactor:1,serviceWorkers:'block'});
 await context.route('**/*',r=>r.request().url().startsWith(root)?r.continue():r.abort());
 const p=await context.newPage();p.setDefaultTimeout(3500);p.on("pageerror",e=>console.error("PAGE ERROR",e));return p
 }
 await run(open,root);
 }finally{await browser?.close();s.close()}
}
