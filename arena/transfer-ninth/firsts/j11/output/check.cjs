const {chromium}=require('playwright');
const {createServer}=require('node:http');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');
module.exports=async function run(test) {
  const server=createServer((req,res)=>{
    let file=new URL(req.url,'http://localhost').pathname.replace(/^\/desk\//,'');
    if(!file||file.endsWith('/')) file+='index.html';
    const mime={html:'text/html',json:'application/json',css:'text/css',js:'text/javascript',svg:'image/svg+xml'};
    try { const p=resolve('site',file); if(!p.startsWith(resolve('site')+'/'))throw Error();
      const body=readFileSync(p);
      res.setHeader('Content-Type',mime[file.split('.').pop()]+'; charset=utf-8');
      res.end(body);
    } catch { res.writeHead(404).end() }
  });
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  let browser;
  try {
    const origin='http://127.0.0.1:'+server.address().port;
    browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
    const pages=[];
    async function open(width=1440,height=900,route=''){
      const mobile=width<500;
      const page=await browser.newPage({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'});
      pages.push(page);
      page.setDefaultTimeout(2500);
      page.on('pageerror',e=>console.error('Page error',e));
      await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
      await page.goto(origin+'/desk/'+route);
      console.log('CSS viewport',await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]));
      return page;
    }
    try{await test({open,assert,origin,read:filename=>JSON.parse(readFileSync(filename))});}
    catch(e){
      for(const [index,p] of pages.entries())if(!p.isClosed())await p.screenshot({path:'output/fail-'+Date.now()+'-'+index+'.png'});
      throw e;
    }
  }finally{
    if(browser) await browser.close();
    server.close();
  }
};
