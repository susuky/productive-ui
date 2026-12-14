const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const sizes=[[1440,900],[390,640],[320,480]];
const folder=path.join(__dirname,'../site');
const seed=JSON.parse(fs.readFileSync(path.join(__dirname,'../input/show.json')));
const here=name=>path.join(__dirname,name);
const blocked=[],errors=[];
async function run(test){
 const server=http.createServer((req,res)=>{
   const name=req.url.replace(/^\/local\/show\//,'')||'index.html';
   if(!/^[a-zA-Z.]+$/.test(name)||!fs.existsSync(path.join(folder,name))) return res.writeHead(404).end();
   res.setHeader('Content-Type',({html:'text/html',css:'text/css',js:'text/javascript',json:'application/json'})[name.split('.').pop()]+'; charset=utf-8');
   fs.createReadStream(path.join(folder,name)).pipe(res);
 });
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const origin='http://127.0.0.1:'+server.address().port, url=origin+'/local/show/';
 let browser;
 try{
   browser=await chromium.launch({headless:true,args:['--disable-gpu']});
   async function create(width,height,fresh=false){
    if(fresh){await browser.close();browser=await chromium.launch({headless:true,args:["--disable-gpu"]});}
    const ctx=await browser.newContext({isMobile:width<900,hasTouch:width<900,locale:'en-US',deviceScaleFactor:1,viewport:{width,height},acceptDownloads:true});
    await ctx.route('**/*',r=>{ if(r.request().url().startsWith(origin+'/')) return r.continue(); blocked.push(r.request().url()); return r.abort() });
    ctx.on('page',p=>{ p.on('pageerror',err=>{errors.push(err.message);console.log('Page exception',err.message)}); p.setDefaultTimeout(3000); });
    const p=await ctx.newPage();
    await p.goto(url);
    await p.locator('#liveCue h2').waitFor();
    console.log('Viewport',width,await p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,navigator.maxTouchPoints,document.body.scrollWidth]));
    return p;
   }
   await test({create,url,blocked,errors,sizes,seed,here});
   console.log('Outside requests',blocked,'page errors',errors);
 } catch(e){console.error(e);process.exitCode=1}
 finally { if(browser) await browser.close();server.close() }
}
module.exports=run;
