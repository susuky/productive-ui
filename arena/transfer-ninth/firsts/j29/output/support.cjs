const {chromium} = require('playwright');
const fs = require('node:fs/promises'), path = require('node:path'), http=require('node:http');
const assert=require('node:assert/strict');
async function run(test){
  const server=http.createServer(async (req,res)=>{
    const ext={'svg':'image/svg+xml','css':'text/css','js':'text/javascript','html':'text/html','json':'application/json'};
    const url=new URL(req.url,'http://localhost');
    if(!url.pathname.startsWith('/exhibits/workbench/')){res.writeHead(404);return res.end()}
    const relative=url.pathname.slice('/exhibits/workbench/'.length)+(url.pathname.endsWith('/')?'index.html':'');
    try{
      const body=await fs.readFile(path.join('site',relative));
      res.writeHead(200,{'content-type':ext[relative.split('.').at(-1)]+';charset=utf-8'});
      res.end(body);
    }catch{res.writeHead(404);res.end()}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port, home=base+'/exhibits/workbench/';
  const errors=[];
  let browser;
  try{
    browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
    const visit=async (width=1440,height=900)=>{
      const context=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,serviceWorkers:'block',isMobile:width<700,hasTouch:width<700});
      await context.route('**/*',route=>{
        if(new URL(route.request().url()).origin===base)return route.continue();
        errors.push(route.request().url());return route.abort();
      });
      const p=await context.newPage();
      p.setDefaultTimeout(3500);
      p.on('pageerror',e=>errors.push(e.message));
      await p.goto(home);await p.locator('#rows li').first().waitFor({state:'attached'});
      console.log('Requested',width,height,'CSS viewport + scrollWidth',await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]));
      return p;
    };
    const download=async (p,key,action='click')=>{
      const [f]=await Promise.all([p.waitForEvent('download'),p.locator(key)[action]()]);
      const file='output/'+f.suggestedFilename();
      await f.saveAs(file);
      return {file,data:JSON.parse(await fs.readFile(file,'utf8'))};
    };
    await test({visit,download,home,fs,assert});
    assert.deepEqual(errors,[]);
    console.log('No page errors or external requests');
  }finally{await browser?.close();await new Promise(resolve=>server.close(resolve))}
}
module.exports=run;
