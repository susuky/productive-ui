const fs=require("node:fs"), http=require("node:http"),{chromium}=require("playwright");
const types={html:"text/html",js:"text/javascript",css:"text/css",json:"application/json",wav:"audio/wav"};
module.exports=async(run,folder='site')=>{
 const server=http.createServer((req,res)=>{
  let name=req.url.split('?')[0].replace(/^\/field\//,'')||'index.html';
  if(!/^[\w.-]+$/.test(name)||!fs.existsSync(folder+'/'+name)){res.writeHead(404);return res.end()}
  const data=fs.readFileSync(folder+'/'+name), range=req.headers.range;
  let [from,end]=range?range.slice(6).split('-').map(Number):[0,0]; end=end||data.length-1;
  const head={'Content-Type':types[name.split('.').pop()],'Accept-Ranges':'bytes','Content-Length':end-from+1};
  if(range)head['Content-Range']='bytes '+from+'-'+end+'/'+data.length;
  res.writeHead(range?206:200,head);res.end(data.subarray(from,end+1))
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let b;
 try{
  b=await chromium.launch({args:['--disable-gpu']});const origin='http://127.0.0.1:'+server.address().port;
  async function page(width=1440,height=900,storage){
   const context=await b.newContext({viewport:{width,height},deviceScaleFactor:1,locale:'en-US',hasTouch:width<640,isMobile:width<640,acceptDownloads:true,storageState:storage?{cookies:[],origins:[{origin,localStorage:storage}]}:undefined});
   await context.route("**/*",r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
   const p=await context.newPage();p.on("pageerror",e=>console.error("PAGE",e));p.setDefaultTimeout(4000);await p.goto(origin+'/field/');await p.waitForSelector('#regions article');
   console.log("viewport",await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,navigator.maxTouchPoints,navigator.language]));return p
  }
  await run(page)
 } finally{await b?.close();server.closeAllConnections();server.close()}
};
