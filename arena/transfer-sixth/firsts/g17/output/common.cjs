const {chromium}=require('playwright'),http=require('http'),fs=require('fs');
const sizes=[[1440,900],[390,640],[320,480]];
async function run(task) {
 const server=http.createServer((req,res)=>{
   const file=req.url.slice('/editor/'.length)||'index.html';
   if(!['index.html','app.js','style.css','sample.json'].includes(file)){res.writeHead(404);return res.end()}
   res.writeHead(200,{'Content-Type':{'html':'text/html','js':'text/javascript','json':'application/json','css':'text/css'}[file.split('.').pop()]+'; charset=utf-8'});
   res.end(fs.readFileSync('site/'+file));
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/editor/';
 let browser;
 try {
  browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--no-sandbox']});
  const open=async ([width,height],before)=>{
    const ctx=await browser.newContext({locale:'en-US',viewport:{width,height},isMobile:width<600,hasTouch:width<600,deviceScaleFactor:1});
    await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
    const page=await ctx.newPage();
    page.setDefaultTimeout(4000);
    page.on('pageerror',e=>console.error('pageerror',e.message));
    if(before) await before(page);
    await page.goto(url);await page.waitForSelector('#pages button');
    console.log('Viewport',await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight,navigator.maxTouchPoints]));
    return page;
  }
  await task({open,url,sizes,browser});
 } finally {await browser?.close();server.close()}
}
module.exports=task=>run(task).catch(e=>{console.error(e);process.exitCode=1});
