const assert=require('node:assert/strict');
const { chromium }=require('playwright');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const content={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json'};
const root='/books/studio/';
module.exports=async function run(check){
  const server=http.createServer((req,res)=>{
    if(!req.url.startsWith(root)){res.writeHead(404).end();return;}
    const name=req.url.slice(root.length)||'index.html';
    if(!/^[\w.-]+$/.test(name)||!content[path.extname(name)]){res.writeHead(404).end();return;}
    res.writeHead(200,{'Content-Type':content[path.extname(name)]+'; charset=utf-8'});
    res.end(fs.readFileSync('site/'+name));
  });
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  let browser;
  const origin='http://127.0.0.1:'+server.address().port;
  const errors=[];
  try{
    browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--no-sandbox']});
    async function fresh(width,height){
      const phone=width<881;
      const context=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:phone,hasTouch:phone,acceptDownloads:true});
      await context.route('**/*',route=>{
        if(new URL(route.request().url()).origin===origin)return route.continue();
        errors.push(route.request().url());
        return route.abort();
      });
      const page=await context.newPage();
      page.setDefaultTimeout(2500);
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
      await page.goto(origin+root);
      await page.waitForSelector('[data-id="PAY-901"]');
      console.log('viewport',await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,devicePixelRatio,navigator.maxTouchPoints]));
      return page;
    }
    await check({fresh,assert,errors,origin,fs});
    assert.deepEqual(errors,[]);
  }finally{
    if(browser)await browser.close();
    server.close();
    if(errors.length)console.log('errors',errors);
  }
};
