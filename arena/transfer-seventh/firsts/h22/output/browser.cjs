const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert').strict;
const sizes=[[1440,900],[390,640],[320,480]];
const prefix='/demo/ledger/';
const input=JSON.parse(fs.readFileSync('input/ledger.json','utf8'));
async function run(fn){
  const server=http.createServer((req,res)=>{
    let file=req.url.slice(prefix.length)||'index.html';
    if(!req.url.startsWith(prefix)||!fs.existsSync('site/'+file)||file.includes('/')){res.writeHead(404);return res.end()}
    res.setHeader('content-type',({'.html':'text/html','.css':'text/css','.js':'text/javascript'})[path.extname(file)]+';charset=utf-8');
    res.end(fs.readFileSync('site/'+file));
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port;
  const url=origin+prefix;
  const browser=await chromium.launch({headless:true,args:['--disable-gpu']});
  const errors=[];
  async function page(size){
    const [width,height]=size;
    const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500,locale:'en-US',acceptDownloads:true});
    await ctx.route('**/*',r=>{
      if(new URL(r.request().url()).origin===origin)return r.continue();
      errors.push(r.request().url());return r.abort();
    });
    const p=await ctx.newPage();
    p.setDefaultTimeout(3000);
    p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
    await p.goto(url);
    console.log('viewport',await p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,navigator.maxTouchPoints,document.documentElement.scrollWidth,document.documentElement.scrollHeight]));
    return p;
  }
  try{await fn({page,sizes,assert,input});assert.deepEqual(errors,[])}
  finally{await browser.close();await new Promise(r=>server.close(r))}
}
module.exports={run};
