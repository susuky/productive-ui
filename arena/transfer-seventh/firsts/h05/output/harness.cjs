const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict');
const go=async test=>{
 const server=http.createServer((req,res)=>{
 const file=decodeURIComponent(req.url.replace(/^\/fieldnotes\//,'').split('?')[0]).replace(/\/$/,'/index.html');
 if(!/^(input\/product|site|output)\/[a-zA-Z0-9_.-]+$/.test(file)||!fs.existsSync(file)) return res.writeHead(404).end();
 const mime={'.json':'application/json','.html':'text/html','.css':'text/css','.js':'text/javascript','.wav':'audio/wav'}[path.extname(file)];
 const bytes=fs.readFileSync(file);
 const headers={'Content-Type':mime,'Cache-Control':'no-store','Accept-Ranges':'bytes'};
 if(req.headers.range){
 const [from,to]=req.headers.range.slice(6).split('-').map(Number);
 const end=to||bytes.length-1;
 res.writeHead(206,{...headers,'Content-Range':'bytes '+from+'-'+end+'/'+bytes.length,'Content-Length':end-from+1});res.end(bytes.subarray(from,end+1));
 }else {res.writeHead(200,{...headers,'Content-Length':bytes.length});res.end(bytes)}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/fieldnotes/';
 const browser=await chromium.launch({headless:true,args:['--disable-gpu']});
 try{
 const client=async(w=1440,h=900,sub='site/',state)=>{
 const context=await browser.newContext({viewport:{width:w,height:h},isMobile:w<=390,hasTouch:w<=390,deviceScaleFactor:1,locale:'en-US',storageState:state});
 context.setDefaultTimeout(2800);
 await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 let p=await context.newPage();
 p.on('pageerror',e=>console.error('ERR',e.message));
 await p.goto(base+sub);if(sub.endsWith('/'))await p.waitForSelector('#regions article');
 console.log(sub,await p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,navigator.maxTouchPoints,navigator.language]));
 return p};
 await test(client,base,a,fs);
 }finally{await browser.close();server.close()}
};
module.exports=fn=>go(fn).catch(e=>{console.error(e);process.exitCode=1});
