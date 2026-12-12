const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const review=JSON.parse(fs.readFileSync('review.json'));
async function serve(side) {
  const root=path.resolve(path.dirname(review.sides[side].entry));
  const server=http.createServer((req,res)=>{
    let name=decodeURIComponent(new URL(req.url,'http://localhost/').pathname);
    if (name==='/') name='/index.html';
    const target=path.resolve(root,'.'+name);
    if(!target.startsWith(root+path.sep))return res.writeHead(403).end();
    const type={'html':'text/html; charset=utf-8','css':'text/css','js':'text/javascript','svg':'image/svg+xml','json':'application/json','woff2':'font/woff2','png':'image/png','webp':'image/webp','jpg':'image/jpeg'}[name.split('.').pop()];
    fs.readFile(target,(err,b)=>{if(err)return res.writeHead(404).end();res.writeHead(200,{'Content-Type':type||'application/octet-stream'}).end(b)});
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  return {url:'http://127.0.0.1:'+server.address().port,server};
}
async function journey(run) {
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  console.log('Chrome',browser.version(),'Playwright',require('playwright/package.json').version);
  try {
    const results=await Promise.all(['A','B'].map(async side=>{
      const {url,server}=await serve(side);
      try {return await Promise.all(['desktop','short'].map(async size=>{
        const touch=size==='short',[width,height]=review.viewports[size],opts={viewport:{width,height},isMobile:touch,hasTouch:touch,acceptDownloads:true};
        const context=await browser.newContext(opts);
        const p=await context.newPage(),id=side+'-'+size,dir='evidence/'+id+'-',log=[];
        p.setDefaultTimeout(2800);p.on('pageerror',err=>log.push('page error: '+err.message));
        const open=async page=>{await page.goto(url);await page.waitForTimeout(350)};
        const pause=()=>p.waitForTimeout(160);
        const act=async (el,key)=>{if(key){await el.focus();await p.keyboard.press(key)}else if(touch)await el.tap();else await el.click();await pause()};
        const role=(name,rx)=>p.getByRole(name,{name:rx}),btn=(rx)=>role('button',rx);
        const snap=async name=>{await pause();await p.screenshot({path:dir+name+'.png'});const geom=await p.evaluate(()=>({x:window.scrollX,y:window.scrollY,w:document.documentElement.scrollWidth,h:window.innerHeight}));log.push({name,...geom})};
        const download=async(el,label)=>{const [dl]=await Promise.all([p.waitForEvent('download',{timeout:4500}),act(el)]);let file=dir+label+'.json';await dl.saveAs(file);log.push([label,dl.suggestedFilename()]);return JSON.parse(fs.readFileSync(file))};
        const aria=async (name='body')=>await p.locator(name).ariaSnapshot();
        const keyboard=async()=>{await p.keyboard.press('Tab');await pause();log.push(['Tab',await p.evaluate(()=>[document.activeElement.getAttribute('aria-label'),document.activeElement.innerText].join(' '))]);await snap('focus')};
        try {await open(p);await run({id,side,size,p,context,browser,url,opts,open,touch,dir,log,act,snap,role,btn,download,keyboard,pause,aria})}
        catch(e){log.push('ERROR '+String(e).slice(0,420));await snap('stop');log.push((await aria()).slice(0,650))}
        finally{await context.close()}
        return [id,log]
      }))}finally{server.closeAllConnections();server.close()}
    }));
    for(const [id,log]of results.flat())console.log(id,...log)
  }finally{await browser.close()}
}
module.exports=journey;

