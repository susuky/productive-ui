const {chromium}=require('playwright');
const http=require('node:http'), fs=require('node:fs'), path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve('site');
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  const name=url.pathname.replace('/some/path/','')||'index.html';
  const file=path.resolve(root,name);
  if(!file.startsWith(root+'/')||!fs.existsSync(file)){res.writeHead(404);return res.end('not found')}
  const types={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml'};
  res.writeHead(200,{'Content-Type':(types[path.extname(file).slice(1)]||'text/plain')+';charset=utf-8'});
  fs.createReadStream(file).pipe(res)
});
async function run(test){
 let browser;
 try {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  const app=origin+'/some/path/';
  browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']});
  const sizes=[[1440,900],[390,640],[320,480]],errors=[],outside=[];
  async function load([width,height],url=app){
    const touch=width<500;
    const context=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:touch,hasTouch:touch,acceptDownloads:true});
    await context.route('**/*',route=>{
      const uri=route.request().url();
      if(new URL(uri).origin===origin)return route.continue();
      outside.push(uri);return route.abort();
    });
    const p=await context.newPage();
    p.setDefaultTimeout(3500);
    p.on('pageerror',e=>{ console.log('PAGE ERROR',e.message,e.stack?.slice(0,500));errors.push(e.message)});
    p.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url())});
    await p.goto(url);
    await p.waitForSelector('#surface svg,#error:visible,#text,#surface img');
    await p.waitForTimeout(110);
    const dims=await p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,navigator.language,document.documentElement.scrollWidth,document.documentElement.scrollHeight]);
    console.log('viewport',dims);
    assert.deepEqual(dims,[width,height,1,'en-US',width,height]);
    const act=sel=>touch?p.locator(sel).tap():p.locator(sel).click();
    const snap=async tag=>{await p.waitForTimeout(140);await p.screenshot({path:'output/'+width+'-'+tag+'.png'})};
    return {p,context,act,snap,touch};
  }
  await test({app,load,sizes,assert,errors,outside});
  console.log('page errors',errors,'external',outside)
 } finally {
  await browser?.close();server.close();
 }
}
module.exports=fn=>run(fn).catch(e=>{console.error(e);process.exitCode=1});
