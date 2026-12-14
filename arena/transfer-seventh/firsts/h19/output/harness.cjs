const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../site');
const types={'.css':'text/css','.js':'text/javascript','.html':'text/html','.json':'application/json','.ttf':'font/ttf'};
const server=http.createServer((req,res)=>{
 const name=path.basename(req.url)==='nested' ? 'index.html':path.basename(req.url);
 const src=path.join(root,name);
 if(!fs.existsSync(src)||!fs.statSync(src).isFile()){res.writeHead(404).end('Not found');return;}
 res.setHeader('Content-Type',types[path.extname(src)]||'text/plain');
 res.end(fs.readFileSync(src));
});
module.exports=async function run(fn){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/one/nested/';
 let browser, runtimeErrors=[],external=[];
 try {
  browser=await chromium.launch({headless:true,args:['--disable-gpu']});
  async function create(width=1440,height=900){
   const context=await browser.newContext({locale:'en-US',viewport:{width,height},deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500,acceptDownloads:true});
   const page=await context.newPage();page.setDefaultTimeout(3000);
   page.on('pageerror',err=>{runtimeErrors.push(err.message);console.error(err.message)});
   await context.route('**/*',route=>{const dest=route.request().url();if(dest.startsWith(url)||dest.startsWith('blob:')||dest.startsWith('data:'))return route.continue();external.push(dest);return route.abort()});
   await page.goto(url);
   await page.waitForSelector('#receipt-list .record',{state:'attached'});
   await page.evaluate(()=>document.fonts.ready);
   console.log('Viewport',await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight,navigator.language,devicePixelRatio,navigator.maxTouchPoints]));
   return page;
  }
  const snap=async(p,name)=>p.screenshot({path:path.resolve(__dirname,name+'.png')});
  await fn({create,snap,fs,path,assert});
  assert.deepEqual(runtimeErrors,[]);assert.deepEqual(external,[]);
  console.log('No uncaught page errors or external requests.');
 } finally {await browser?.close();server.closeAllConnections();server.close();}
};

