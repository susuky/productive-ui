const http = require("node:http");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const executablePath = '/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const root = "/exhibit/local/";
const mime = {html:"text/html",json:"application/json",css:"text/css",js:"text/javascript"};
module.exports = async (name, test)=>{
  const record = fs.createWriteStream('output/'+name+'.log');
  const log = (...args)=>{console.log(...args); record.write(args.map(a=>typeof a==='string'?a:JSON.stringify(a)).join(' ')+'\n')};
  const server=http.createServer((req,res)=>{
    let path=req.url.split('?')[0];
    if(path.endsWith('/'))path+='index.html';
    if(!path.startsWith(root)||path.includes('..'))return res.writeHead(404).end();
    fs.readFile('site/'+path.slice(root.length),(err,content)=>{
      if(err)return res.writeHead(404).end();
      res.writeHead(200,{'Content-Type':mime[path.split('.').at(-1)]+';charset=utf-8'});res.end(content);
    });
  });
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const origin='http://127.0.0.1:'+server.address().port;
  let browser, page;
  try{
    browser=await chromium.launch({headless:true,executablePath,args:['--disable-gpu']});
    log('UTC',new Date().toISOString(),'node',process.version,'playwright',require('playwright/package.json').version,'chromium',browser.version());
    const errors=[];
    const open=async(width=1440,height=900)=>{
      const context=await browser.newContext({locale:'en-US',deviceScaleFactor:1,viewport:{width,height},isMobile:width<=390,hasTouch:width<=390,serviceWorkers:'block'});
      await context.route('**/*',r=>r.request().url().startsWith(origin+'/')||r.request().url().startsWith('blob:')?r.continue():r.abort());
      const p=page=await context.newPage();
      p.on('pageerror',e=>{errors.push(e.message);log('Page error',e.stack)});
      p.setDefaultTimeout(3500);await p.goto(origin+root);await p.waitForFunction(()=>localStorage.getItem('gallery-desk/current-v1'));
      log('viewport',await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight]));
      return p;
    };
    const data=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('gallery-desk/current-v1')));
    const capture=(p,id)=>p.screenshot({path:'output/'+id+'.png',animations:'disabled'});
    const download=async(p,id)=>{
      const [dl]=await Promise.all([p.waitForEvent('download'),p.click(id)]);
      log('download',dl.suggestedFilename());return JSON.parse(fs.readFileSync(await dl.path(),'utf8'));
    };
    const upload=(p,obj)=>p.setInputFiles('#file',{name:'data.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});
    await test({open,log,capture,download,upload,data,assert,fs,base:origin+root});
    assert.deepEqual(errors,[]);
    log('PASS',new Date().toISOString());
  }catch(e){
    log('FAIL',e.stack);process.exitCode=1;
    await page?.screenshot({path:'output/'+name+'-failure.png'}).catch(()=>{});
  }finally{
    await browser?.close();server.close();record.end();
  }
};
