const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const widths=[[1440,900],[390,640],[320,480]];
const base='/inside/folder/product/';
const server=http.createServer((req,res)=>{
  const file=new URL(req.url,'http://localhost').pathname;
  if(!file.startsWith(base)){res.writeHead(404).end();return}
  const resource='site/'+(file.slice(base.length)||'index.html');
  if(resource.includes('..'))return res.writeHead(403).end();
  const type=({'.css':'text/css','.js':'application/javascript','.html':'text/html','.svg':'image/svg+xml'})[path.extname(resource)]||'text/plain';
  fs.readFile(resource,(err,data)=>{
    if(err)res.writeHead(404).end();
    else res.writeHead(200,{'Content-Type':type+'; charset=utf-8'}).end(data)
  });
});
const blocked=[],errors=[];
async function main(suite) {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port, url=origin+base;
  let browser;
  console.log('Start',new Date(),url);
  try{
    browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu','--no-sandbox']});
    async function create(width,height,address=url) {
      const mobile=width<700;
      const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'en-US',acceptDownloads:true});
      await context.route('**/*',route=>{
        const uri=route.request().url();
        if(uri.startsWith(origin+'/')||uri.startsWith('blob:')||uri.startsWith('data:'))return route.continue();
        blocked.push(uri);return route.abort();
      });
      const p=await context.newPage();
      p.setDefaultTimeout(4000);
      p.on('pageerror',e=>{errors.push(e.message);console.error('Page error',e.stack)});
      p.on('console',e=>{if(['error','warning'].includes(e.type()))console.log(e.type(),e.text().slice(0,150))});
      p.tapOrClick=async s=>mobile?p.locator(s).tap():p.locator(s).click();
      p.shot=async name=>{await p.waitForTimeout(150);await p.screenshot({path:'output/'+name+'-'+width+'.png'})};
      await p.goto(address);
      await p.waitForTimeout(300);
      const actual=await p.evaluate(()=>({width:innerWidth,height:innerHeight,w:document.body.scrollWidth,h:document.body.scrollHeight,dpr:devicePixelRatio,lang:navigator.language,touch:navigator.maxTouchPoints}));
      console.log('CSS viewport',actual);
      assert.equal(actual.width,width);assert.equal(actual.height,height);
      return p;
    }
    await suite({create,url,widths,browser,assert,fs});
    assert.deepEqual(blocked,[]);assert.deepEqual(errors,[]);
    console.log('Pass. Blocked requests',blocked.length,'Page errors',errors.length);
  } catch(e){console.error('FAIL',e);process.exitCode=1}
  finally{if(browser)await browser.close();server.close();console.log('End',new Date())}
}
module.exports=main;
if(require.main===module)main(async({create,widths})=>{
  for(const [w,h] of widths){
    const p=await create(w,h);
    await p.shot('first');
    console.log(await p.evaluate(()=>({errors:document.querySelector('#error').textContent,selected:document.querySelector('#identity').textContent,scroll:[...document.querySelectorAll('aside, #editor-pane, #review, #canvas, #options, header')].map(e=>[e.id||e.tagName,e.clientWidth,e.clientHeight,e.scrollHeight])})));
    await p.context().close();
  }
});
