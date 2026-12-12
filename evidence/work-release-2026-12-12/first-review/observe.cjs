const {chromium}=require('playwright');
const fs=require('fs'), http=require('http'), path=require('path');
const root=path.resolve('docs'), out=__dirname;
const server=http.createServer((req,res)=>{
 let f=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(f.endsWith('/'))f+='index.html';
 if(!f.startsWith(root)||!fs.existsSync(f)){res.writeHead(404).end('missing');return}
 if(fs.statSync(f).isDirectory()){res.writeHead(302,{Location:req.url+'/'}).end();return}
 res.setHeader('content-type',({'.css':'text/css','.js':'application/javascript','.json':'application/json','.svg':'image/svg+xml','.html':'text/html; charset=utf-8','.woff2':'font/woff2','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.csv':'text/csv'})[path.extname(f)]||'text/plain');
 fs.createReadStream(f).pipe(res);
});
const launch=async fn=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true});
 const logs=[];
 const log=(...args)=>{console.log(...args);logs.push(args)};
 const base='http://127.0.0.1:'+server.address().port;
 const fresh=async(item,width=1440,height=width===1440?900:width===390?640:480)=>{
  const c=await browser.newContext({viewport:{width,height},isMobile:width<500,hasTouch:width<500,acceptDownloads:true});
  const p=await c.newPage();p.setDefaultTimeout(3400);
  p.on('pageerror',e=>log('ERROR',item,e.message));p.on('response',r=>{if(r.status()>=400)log('HTTP',r.status(),r.url())});
  await p.goto(base+'/'+item+'/');return p
 };
 const snap=async(p,name)=>{
   await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(110);
   await p.screenshot({path:out+'/'+name+'.jpg',type:'jpeg',quality:87,animations:'disabled'});
   fs.writeFileSync(out+'/'+name+'.txt',await p.locator('body').ariaSnapshot());
   const box=await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight,scrollY,document.activeElement?.outerHTML.slice(0,110)]);
   log(name,box);
 };
 const save=async(p,a,prefix)=>{const [d]=await Promise.all([p.waitForEvent('download'),a()]);const file=out+'/'+prefix+'-'+d.suggestedFilename();await d.saveAs(file);log('download',path.basename(file));return file};
 const offline=async(p)=>{await p.evaluate(()=>Promise.race([navigator.serviceWorker.ready.then(()=>true),new Promise(r=>setTimeout(()=>r(false),2400))])).then(r=>log('SW ready',r));await p.context().setOffline(true);await p.reload();log('offline',await p.title(),(await p.locator('body').innerText()).slice(0,100))};
 try{await fn({browser,fresh,base,out,snap,save,offline,log})}
 catch(e){log('failure',e.stack);process.exitCode=1}
 finally{fs.writeFileSync(out+'/'+path.basename(process.argv[1])+'.json',JSON.stringify(logs,null,1));await browser.close();server.closeAllConnections();server.close()}
};
module.exports={launch};

