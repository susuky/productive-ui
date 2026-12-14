const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.env.BASE_PRODUCT==='yes'?'input/product':'site');
const run=async test=>{
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    const f=path.join(root,decodeURIComponent(url.pathname.replace(/^\/paint\//,''))||'index.html');
    if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}
    res.setHeader('Content-Type',({'html':'text/html','css':'text/css','js':'text/javascript','json':'application/json','svg':'image/svg+xml','wasm':'application/wasm','png':'image/png'})[path.extname(f).slice(1)]||'application/octet-stream');
    fs.createReadStream(f).pipe(res)
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port;
  let browser;
  try{
    browser=await chromium.launch({headless:true,args:['--disable-gpu']});
    async function open(width){
      const mobile=width!==1440;
      const height=({1440:900,390:640,320:480})[width]
      const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,locale:'en-US',acceptDownloads:true});
      const page=await ctx.newPage();
      const outside=[],errors=[];
      await page.route('**/*',r=>{
        const u=r.request().url()
        if(!u.startsWith(origin+'/')&&/^https?:/.test(u)){outside.push(u);return r.abort()}
        return r.continue();
      });
      page.on('pageerror',e=>{errors.push(e.message);console.error('Exception',e.message)})
      page.setDefaultTimeout(3500);
      await page.goto(origin+'/paint/');
      await page.waitForSelector('body.loaded');
      await page.waitForTimeout(200);
      const viewport=await page.evaluate(()=>[innerWidth,innerHeight,visualViewport.width,visualViewport.height,devicePixelRatio,navigator.language,navigator.maxTouchPoints])
      const click=async locator=>{if(typeof locator==='string')locator=page.locator(locator);return mobile?locator.tap():locator.click()};
      const shot=async name=>page.screenshot({path:'output/'+name+'-'+width+'.png'});
      const pause=ms=>page.waitForTimeout(ms||170);
      const menu=async (...labels)=>{for (let item of labels)await click(page.locator('.main_menu .trn').getByText(item,{exact:true}).or(page.locator('.main_menu .trn').filter({hasText:new RegExp('^'+item+'$')})).first())};
      const choose=async (trigger,name)=>{let [file]=await Promise.all([page.waitForEvent('filechooser'),trigger()]);await file.setFiles(name);await pause(350)};
      return{page,ctx,viewport,errors,outside,click,shot,pause,menu,choose,mobile,width,height};
    }
    await test(open);
  }finally{if(browser)await browser.close();server.closeAllConnections();server.close()}
};
module.exports=run;
