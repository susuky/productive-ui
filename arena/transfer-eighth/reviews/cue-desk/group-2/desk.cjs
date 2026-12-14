const {chromium}=require('playwright'), fs=require('node:fs'), http=require('node:http'),path=require('node:path');
const root=path.resolve(__dirname,'../..'), aliases=['Y27','Y36','Y24','Y21'], sizes=[[1440,900],[390,640],[320,480]];
const write=(f,v)=>fs.writeFileSync(f,JSON.stringify(v,null,2)+'\n');
const server=http.createServer((req,res)=>{
 const p=decodeURIComponent(new URL(req.url,'http://localhost').pathname), f=path.resolve(root,'.'+p);
 if(!aliases.some(x=>f.startsWith(path.join(root,x)+'/'))){res.writeHead(404);res.end();return}
 fs.readFile(f,(err,buf)=>{if(err){res.writeHead(404);res.end();return}
 const mime=({html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',png:'image/png',woff2:'font/woff2',woff:'font/woff',ttf:'font/ttf',ico:'image/x-icon'})[path.extname(f).slice(1)]||'application/octet-stream';
 res.writeHead(200,{'Content-Type':mime});res.end(buf)})
})
const sleep=t=>new Promise(r=>setTimeout(r,t));
async function run(work){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port
 let browser;
 try{
 browser=await chromium.launch({args:['--no-sandbox']});
 const env={requested:{model:'gpt-6.3-astra',effort:'max'},selfReport:'Codex (GPT-6)',actualModel:null,actualEffort:null,actualTokens:null,costUSD:null,node:process.version,playwright:require('playwright/package.json').version,chromium:browser.version(),locale:'en-US',deviceScaleFactor:1,isMobileAndHasTouch:'widths 390,320 only',origin:'127.0.0.1; block external requests',serviceWorkers:'block',order:aliases,viewports:sizes};
 async function make(id,[width,height],dir='',session='sender'){
  const mobile=width<500, ctx=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',acceptDownloads:true});
  const log=[],blocked=[],errors=[],s={id,width,height,ctx,mobile,log,blocked,errors,dir,session};
  await ctx.route('**/*',route=>{const u=route.request().url();if(u.startsWith(origin+'/'))return route.continue();blocked.push(u);return route.abort()});
  s.open=async()=>{
   const p=s.p=await ctx.newPage();p.setDefaultTimeout(2300);
   p.on('pageerror',e=>errors.push(e.message));await p.goto(origin+'/'+id+'/index.html');await sleep(190);
   log.push(['open',session]);return p;
  };await s.open();
  s.obs=async()=>({configuredViewport:[width,height],...await s.p.evaluate(()=>({actualViewport:[innerWidth,innerHeight],visualViewportScale:visualViewport.scale,visible:[visualViewport.width,visualViewport.height],devicePixelRatio,touch:navigator.maxTouchPoints,docWidth:document.documentElement.scrollWidth}))});
  s.shot=name=>s.p.screenshot({path:path.join(dir,name+'.png'),fullPage:false});
  s.b=(name)=>s.p.getByRole('button',{name,exact:typeof name==='string'});
  s.t=(name)=>s.p.getByText(name,{exact:typeof name==='string'});
  s.wait=async(ms=140)=>sleep(ms);
  s.click=async(l,label)=>{const t=typeof l==='string'||l instanceof RegExp?s.b(l):l;
   const desc=label||String(l);log.push([mobile?'tap':'click',desc]);if(mobile)await t.tap();else await t.click();await sleep(90)};
  s.key=async k=>{log.push(['key',k]);await s.p.keyboard.press(k);await sleep(60)};
  s.read=async(n=1800)=>console.log((await s.p.locator('body').ariaSnapshot()).slice(0,n));
  s.body=async()=>s.p.locator('body').innerText();
  s.input=async(l,v,label)=>{await s.click(l,label);await s.key('ControlOrMeta+a');log.push(['type',v]);await s.p.keyboard.insertText(v);await sleep(90)};
  s.file=async(l,file,label)=>{const [fc]=await Promise.all([s.p.waitForEvent('filechooser'),s.click(l,label)]);await fc.setFiles(file);log.push(['open file',path.basename(file)]);await sleep(220)};
  s.save=async(l,name,label)=>{const [dl]=await Promise.all([s.p.waitForEvent('download'),s.click(l,label)]);const file=path.join(dir,name);await dl.saveAs(file);log.push(['download',dl.suggestedFilename(),name]);return file};
  return s
 }
 await work({make,env})
 }finally{await browser?.close();server.closeAllConnections();server.close()}
}
module.exports={fs,path,root,write,aliases,sizes,run,sleep};

