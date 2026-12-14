const {chromium}=require("playwright"), path=require("node:path"),fs=require("node:fs"),http=require("node:http");
const sizes=[[1440,900],[390,640],[320,480]];
async function run(test){
 const server=http.createServer((req,res)=>{
  const uri=decodeURI(req.url.split('?')[0]).replace(/\/$/,'/index.html');
  if(uri.includes('..')||!/^\/(site|input\/product)\//.test(uri)){res.writeHead(403);res.end();return}
  const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.wasm':'application/wasm','.png':'image/png','.ico':'image/x-icon'};
  fs.readFile('.'+uri,(err,data)=>{res.writeHead(err?404:200,{'Content-Type':mime[path.extname(uri)]||'application/octet-stream'});res.end(data)})
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
  browser=await chromium.launch({args:['--disable-gpu']});
  const page=async(width=1440)=>{
   const opts={viewport:{width,height:sizes.find(a=>a[0]===width)[1]},isMobile:width<600,hasTouch:width<600,deviceScaleFactor:1,locale:'en-US',acceptDownloads:true};
   const context=await browser.newContext(opts);
   await context.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():(console.log('blocked',r.request().url()),r.abort()));
   const p=await context.newPage();p.setDefaultTimeout(4000);p.on('pageerror',err=>console.error('pageerror',err.message));return p;
  };
  await test({browser,page,url,sizes})
 }finally{if(browser) await browser.close();server.closeAllConnections();server.close()}
}
module.exports={run};
