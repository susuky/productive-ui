const {chromium} = require("playwright");
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png'};
const example = fs.readFileSync('input/inputs/api.txt','utf8');
const test = async (scenario, original = false, sizes = [[1440,900],[390,640],[320,480]]) => {
  const root = path.resolve(original ? 'input/inputs/asciiflow-original-site' : 'site');
  const server = http.createServer((req,res) => {
    const file = path.resolve(root, req.url.slice('/draw/'.length) || 'index.html');
    if (!req.url.startsWith('/draw/') || !file.startsWith(root + '/') || !fs.existsSync(file)) {
      res.writeHead(404); res.end(); return;
    }
    res.setHeader('Content-Type',types[path.extname(file)]||'text/plain');
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const url='http://127.0.0.1:'+server.address().port+'/draw/';
  let browser;
  try {
    browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
    console.log(new Date(),process.version,require('playwright/package.json').version,browser.version());
    for(const [width,height] of sizes){
      const phone=width<500;
      const ctx=await browser.newContext({locale:'en-US',deviceScaleFactor:1,viewport:{width,height},isMobile:phone,hasTouch:phone,serviceWorkers:'block',permissions:['clipboard-read','clipboard-write']});
      await ctx.route('**/*',r=>r.request().url().startsWith(url) ? r.continue() : (console.log('blocked', r.request().url().slice(0,80)),r.abort()));
      const p=await ctx.newPage();
      p.setDefaultTimeout(3500);
      p.on('pageerror',e=>{console.log('Error in page',String(e));process.exitCode=1});
      const id=t=>p.getByTestId(t), btn=t=>p.getByRole('button',{name:t,exact:true});
      const use=async loc=>phone?loc.tap():loc.click();
      const read=()=>p.evaluate(()=>window.__asciiflow__.getCommittedText());
      const paste=async(text)=>{await p.evaluate(t=>navigator.clipboard.writeText(t),text);await p.keyboard.press('Control+v')};
      const shot=name=>p.screenshot({path:'output/'+name+'-'+width+'.png'});
      try {
        await p.goto(url);
        await p.waitForSelector('#ascii-canvas');
        await p.locator('#logo-interstitial').waitFor({state:'hidden',timeout:6000});
        console.log('CSS viewport',await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]),'phone',phone);
        await scenario({p,ctx,phone,width,height,url,id,btn,use,read,paste,shot,example});
      } catch(e) {
        console.log(e);process.exitCode=1;await shot('failure-'+Date.now());
      } finally {await ctx.close()}
    }
  } finally {
    if(browser)await browser.close(); server.close();
  }
};
module.exports={test};
