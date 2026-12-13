const {chromium}=require('playwright');
const {createServer}=require('http');
const fs=require('fs');
const path=require('path');
const assert=require('node:assert/strict');
const base='/sub/folder/';
const server=createServer((req,res)=>{
  const file=req.url.slice(base.length)||'index.html';
  if(!/^[a-z.-]+$/.test(file)||!req.url.startsWith(base)||!fs.existsSync('site/'+file)){
    res.writeHead(404);res.end();return;
  }
  const ext=path.extname(file);
  res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml'})[ext]+';charset=utf-8');
  res.end(fs.readFileSync('site/'+file));
});
async function run(test){
  let browser;
  const errors=[];
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const url='http://127.0.0.1:'+server.address().port+base;
    browser=await chromium.launch({headless:true,args:['--disable-gpu']});
    async function newPage(){
      const page=await browser.newPage({viewport:{width:1366,height:768},locale:'zh-TW'});
      page.on('pageerror',e=>{errors.push(e.message);console.error(e);});
      page.on('request',req=>{if(!req.url().startsWith(url)&&!req.url().startsWith('data:')&&!req.url().startsWith('blob:'))errors.push(req.url());});
      page.setDefaultTimeout(2500);
      await page.goto(url);
      return page;
    }
    await test({page:await newPage(),newPage,assert,fs});
    assert.deepEqual(errors,[]);
    console.log('No JS errors or external HTTP requests.');
  }catch(e){console.error(e);process.exitCode=1;}
  finally{if(browser)await browser.close();server.close();}
}
module.exports=run;
if(require.main===module)run(async({page})=>{
  for(const [width,height] of [[1366,768],[390,844],[1024,768],[1440,900],[320,650],[912,780]]){
    await page.setViewportSize({width,height});
    await page.waitForTimeout(85);
    console.log(width,await page.evaluate(()=>[document.documentElement.scrollHeight,document.documentElement.scrollWidth,...[...document.querySelectorAll('.scroll,.plot')].map(p=>[p.clientWidth,p.clientHeight,p.scrollWidth,p.scrollHeight])]));
    await page.screenshot({path:`output/test-${width}.png`,fullPage:true});
  }
});
