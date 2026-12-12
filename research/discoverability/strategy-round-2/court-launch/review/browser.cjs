const {chromium}=require('/home/nvidia/ping/productive-ui/node_modules/playwright');
const fs=require('node:fs'), http=require('node:http'), path=require('node:path');
const comparison=JSON.parse(fs.readFileSync('../comparison.json','utf8'));
const aliases=['original',...comparison.entries.map(x=>x.alias)], entry='/productive-ui/apps/court-score/';
const write=(file,x)=>fs.writeFileSync(file,typeof x==='string'?x:JSON.stringify(x,null,2)+'\n');
async function withSite(alias,test){
 let root=path.resolve('..',alias==='original'?'original':comparison.entries.find(x=>x.alias===alias).site)
 const server=http.createServer((req,res)=>{
   let file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost/').pathname))
   if(fs.existsSync(file)&&fs.statSync(file).isDirectory()) file=path.join(file,'index.html')
   if(!file.startsWith(root+'/')||!fs.existsSync(file)){res.writeHead(404);res.end('Not found');return}
   res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.woff2':'font/woff2','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.md':'text/plain; charset=utf-8','.txt':'text/plain; charset=utf-8'})[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
  browser=await chromium.launch({headless:true,args:['--disable-gpu']});
  const visit=async(width,height)=>{
    const context=await browser.newContext({viewport:{width,height},isMobile:width<800,hasTouch:width<800,acceptDownloads:true,locale:'en-US',reducedMotion:'reduce'});
    const page=await context.newPage(); page.setDefaultTimeout(2700);
    page.on('dialog', d=>d.accept());page.on('pageerror',e=>console.error('pageerror',alias,width,e.message));
    await page.goto(base+entry,{waitUntil:'load'});return page;
  };
  await test({alias,visit,entry,base});
 }finally{if(browser)await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r))}
}
async function inspect(page,stem){
 await page.evaluate(()=>document.fonts.ready);
 const ui=await page.evaluate(()=>({text:document.body.innerText,width:document.documentElement.scrollWidth,inner:innerWidth,height:document.documentElement.scrollHeight,controls:[...document.querySelectorAll('button,select,input,a,summary,textarea,[role=button]')].map(e=>[e.tagName,e.id,e.getAttribute('aria-label')||'',e.innerText?.slice(0,90),e.href||'',e.value??'',!!e.offsetWidth])}));
 write(stem+'.json',ui);await page.screenshot({path:stem+'.png',animations:'disabled'});return ui
}
module.exports={withSite,inspect,aliases,comparison,write,entry}
if(require.main===module)(async()=>{
 for(const alias of process.argv.slice(2)) await withSite(alias,async({visit})=>{
  const dir='entry/'+alias;fs.mkdirSync(dir,{recursive:true});for(const [w,h] of comparison.viewports){
   const p=await visit(w,h);const ui=await inspect(p,dir+'/'+w);if(w===1440)console.log(alias,ui.text,JSON.stringify(ui.controls));else console.log(alias,w,ui.width,ui.inner,ui.height);await p.context().close()
  }
 })
})().catch(e=>{console.error(e);process.exitCode=1})
