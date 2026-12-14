const { chromium } = require('playwright');
const fs = require('node:fs'), http=require('node:http');
const path = require('node:path');
const assert = require('node:assert/strict');
const widths=[1440,390,320];
const heights={1440:900,390:640,320:480};
const key = 'field-notes:v1';
const read = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
async function tabTo(page, selector) {
  for(let i=0;i<100;i++){
    if(await page.locator(selector).first().evaluate(e=>document.activeElement===e))return;
    await page.keyboard.press('Tab');
  }
  throw Error('Keyboard could not reach '+selector);
}
const activate = async (page,selector) => {await tabTo(page,selector);await page.keyboard.press('Enter')};
const snap = (page,name)=>page.screenshot({path:'output/'+name+'.png', animations:'disabled'});
async function run(checks){
  const server = http.createServer((req,res)=>{
    const route = new URL(req.url,'http://127.0.0.1').pathname;
    const file = route === '/field/' ? 'index.html' : route.startsWith('/field/') ? path.basename(route) : '';
    const type={html:'text/html', js:'text/javascript',css:'text/css',json:'application/json',wav:'audio/wav'}[file.split('.').pop()];
    if(!type || !fs.existsSync('site/'+file)){res.writeHead(404).end();return}
    const body = fs.readFileSync('site/'+file);
    res.setHeader('Content-Type',type);
    if(req.headers.range) {
      const start=Number(req.headers.range.split('=')[1].split('-')[0]);
      res.writeHead(206,{'Content-Range':'bytes '+start+'-'+(body.length-1)+'/'+body.length,'Content-Length':body.length-start,'Accept-Ranges':'bytes'}).end(body.subarray(start));
    } else res.end(body)
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port;
  let browser;
  try{
    browser=await chromium.launch({headless:true,args:['--disable-gpu','--no-sandbox']});
    const errors=[];
    const open=async (width,seed)=>{
      const c=await browser.newContext({viewport:{width,height:heights[width]},deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500,locale:'en-US'});
      await c.route('**/*',route=>{
        if(new URL(route.request().url()).origin===origin)return route.continue();
        errors.push(route.request().url());return route.abort()
      });
      const page=await c.newPage();
      page.setDefaultTimeout(5000);
      page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});
      if(seed)await page.addInitScript(([key,session])=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(session))},[key,seed]);
      await page.goto(origin+'/field/');
      await page.waitForSelector('article');
      const view=await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,navigator.maxTouchPoints]);
      console.log('viewport [width,height,scrollWidth,touchPoints]',view);
      return page;
    };
    await checks({open,read,tabTo,activate,snap,assert,fs,widths,origin});
    assert.deepEqual(errors,[]);
  }finally{await browser?.close();server.closeAllConnections();server.close();}
}
module.exports=run;
