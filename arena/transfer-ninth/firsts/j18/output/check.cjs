const { chromium } = require("playwright");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const base = '/mounted/asciiflow/';
const root = path.join(__dirname,'../site');
const fixture = fs.readFileSync(path.join(__dirname,'api.txt'),'utf8');
const server = http.createServer((req,res)=>{
 const name = decodeURIComponent(req.url.split('?')[0].slice(base.length)) || "index.html";
 const file = path.join(root,name);
 if(!req.url.startsWith(base) || !file.startsWith(root+'/') || !fs.statSync(file,{throwIfNoEntry:false})?.isFile()) return res.writeHead(404).end();
 const type={'.html':'text/html','.svg':'image/svg+xml','.js':'application/javascript','.css':'text/css','.woff2':'font/woff2','.png':'image/png'}[path.extname(file)];
 res.writeHead(200,{'Content-Type':type||'text/plain'}); fs.createReadStream(file).pipe(res);
});
async function run(test,name="test",sizes=[[1440,900],[390,640],[320,480]]) {
 let browser;
 try {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']});
  console.log(name,process.version,require('playwright/package.json').version,browser.version());
  await Promise.all(sizes.map(async([width,height])=>{
   const mobile=width<500;
   const context=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',acceptDownloads:true});
   await context.grantPermissions(['clipboard-read','clipboard-write'],{origin});
   let errors=[];
   await context.route('**/*', async r=>{if(new URL(r.request().url()).origin===origin)await r.continue();else{errors.push('outside '+r.request().url());await r.abort()}});
   const page=await context.newPage();
   page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(4000);
   const shot=title=>page.screenshot({path:path.join(__dirname,name+'-'+width+'-'+title+'.png')});
   const act=locator=>mobile?locator.tap():locator.click();
   const button=value=>page.getByTestId(value);
   const canvas=page.locator('canvas');
   const committed=()=>page.evaluate(()=>window.__asciiflow__.getCommittedText());
   const paste=async text=>{await page.evaluate(s=>navigator.clipboard.writeText(s),text);await page.keyboard.press('Control+v')};
   const box=async(x,y,x2,y2)=>{
    if(mobile) {
     const session=await context.newCDPSession(page);
     const touch=(type,x,y)=>session.send("Input.dispatchTouchEvent",{type,touchPoints:type==="touchEnd"?[]:[{x,y}]});
     await touch("touchStart",x,y); for(let i=1;i<=5;i++)await touch("touchMove",x+(x2-x)*i/5,y+(y2-y)*i/5);await touch("touchEnd");await session.detach();
    }else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x2,y2,{steps:7});await page.mouse.up()}
   };
   try{
    await page.goto(origin+base);
    await page.locator('#logo-interstitial').waitFor({state:'hidden',timeout:6000});
    const viewport=await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.clientWidth,document.documentElement.scrollWidth,devicePixelRatio,navigator.language,window.__asciiflow__.getCellSize()]);
    console.log(width,"CSS",viewport);
    await test({width,height,mobile,context,page,shot,act,button,canvas,committed,paste,box,fixture,assert,origin,errors});
    assert.deepEqual(errors,[]);
    console.log(width,"OK")
   } catch(e){process.exitCode=1;console.log(width,'FAIL',String(e.stack),errors);await shot('failure')}
   finally{await context.close()}
  }));
 } finally {await browser?.close();server.close()}
}
module.exports=run;
if(require.main===module)run(async({width,height,page,act,button,box,shot,committed})=>{
 await box(42,height/2,178,height/2+84);
 const text=await committed();
 assert.ok(text.includes("┌"));
 await act(button('export-button'));
 await act(page.getByText('[preview]',{exact:true}));
 const pre=button('export-text');
 console.log(width,'original box',text,'preview',await pre.textContent(),'panel',await button('export-dialog').boundingBox(),'copy',await button('copy-to-clipboard').boundingBox());
 assert.equal(await pre.textContent(),text);
 await shot('preview');
 await act(page.getByRole('button',{name:/extended/}));
 await act(page.getByRole('button',{name:/basic/}));
 await act(page.getByRole('button',{name:/none/}));
 await act(page.getByRole('button',{name:/# hash/}));
 const basic=await pre.textContent();
 assert.ok(basic.startsWith('# +'));
 await act(button('copy-to-clipboard'));
 assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),basic);
 await act(button('export-button'));
 await act(page.getByTitle("Undo"));assert.equal(await committed(),"");
 await act(page.getByTitle("Redo"));assert.equal(await committed(),text);
},'original');
