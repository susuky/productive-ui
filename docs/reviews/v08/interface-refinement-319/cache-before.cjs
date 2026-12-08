globalThis.upgradePhase='before';
globalThis.upgradeRequests=[];
globalThis.upgradeRoots={before:path.join(A,'published-before/docs'),after:path.join(root,'.artifacts/integration-318-exact-source/docs')};
globalThis.upgradeServer=http.createServer((req,res)=>{
 try{
  let pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1:26344').pathname);
  if(pathname.endsWith('/'))pathname+='index.html';
  const base=upgradeRoots[upgradePhase],file=path.resolve(base,'.'+pathname);
  if(!file.startsWith(base+path.sep))throw Error('Outside owned source');
  const body=fs.readFileSync(file);
  res.setHeader('Cache-Control',pathname.endsWith('/sw.js')?'no-cache':'max-age=600');
  res.setHeader('Content-Type',({'.html':'text/html;charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}[path.extname(pathname)]||'application/octet-stream'));
  upgradeRequests.push({phase:upgradePhase,path:pathname,status:200,bytes:body.length,at:new Date().toISOString()});res.end(body);
 }catch(error){upgradeRequests.push({phase:upgradePhase,path:req.url,status:404,error:error.message,at:new Date().toISOString()});res.statusCode=404;res.end('Not found');}
});
await new Promise(resolve=>upgradeServer.listen(26344,'127.0.0.1',resolve));
log('upgrade-server-start',{port:26344,pid:process.pid,beforeRoot:upgradeRoots.before,afterRoot:upgradeRoots.after});
globalThis.observeUpgrade=async(k,label)=>{
 await use(k);
 const captures=[],pending=[];
 const listener=response=>{
  const url=new URL(response.url());
  if(url.origin!=='http://127.0.0.1:26344'||!/\.(js|css)$/.test(url.pathname))return;
  pending.push((async()=>{
   try{
    const bytes=await response.body(),relative=url.pathname.replace(/^\//,'');
    const expected=path.join(upgradeRoots[upgradePhase],relative);
    const folder=path.join(E,'cache-loaded',label,k);fs.mkdirSync(folder,{recursive:true});
    const dest=path.join(folder,relative.replaceAll('/','_')+'.txt');fs.writeFileSync(dest,bytes);
    captures.push({url:response.url(),status:response.status(),fromServiceWorker:response.fromServiceWorker(),bytes:bytes.length,source:expected,observed:dest,equalsExpectedSource:fs.existsSync(expected)&&bytes.equals(fs.readFileSync(expected))});
   }catch(error){captures.push({url:response.url(),error:error.message});}
  })());
 };
 page.on('response',listener);
 try{await page.reload({waitUntil:'networkidle'});await Promise.all(pending);}finally{page.off('response',listener);}
 await screen(k+'-'+label+'-1440');
 const native=await exportProduct(k,k+'-'+label);
 const sw=await page.evaluate(async()=>({controller:navigator.serviceWorker.controller?.scriptURL,cacheNames:await caches.keys(),onLine:navigator.onLine}));
 const result={product:k,label,phase:upgradePhase,loaded:captures,allLoadedSourcesCurrent:captures.length>0&&captures.every(x=>x.equalsExpectedSource===true),native,sw};
 fs.writeFileSync(path.join(E,k+'-'+label+'.json'),JSON.stringify(result,null,2));
 return result;
};
await startChrome('cache-upgrade');globalThis.devMode=false;
const rows=[];
for(const k of Object.keys(specs)){
 page=await context.newPage();pages[k]=page;await page.setViewportSize({width:1440,height:1000});
 await page.goto('http://127.0.0.1:26344'+specs[k].route,{waitUntil:'networkidle'});
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{timeout:20000});
 await importProduct(k,path.join(inputsDir,specs[k].file));
 const row=await observeUpgrade(k,'published-before');rows.push(row);
 fs.writeFileSync(path.join(E,'cache-before.json'),JSON.stringify(rows,null,2));
 console.log(JSON.stringify({progress:'cache-before',product:k,sourcesCurrent:row.allLoadedSourcesCurrent,nativeBytes:row.native.bytes}));
}
fs.writeFileSync(path.join(E,'cache-requests-before.json'),JSON.stringify(upgradeRequests,null,2));
return rows.map(x=>({product:x.product,sourcesCurrent:x.allLoadedSourcesCurrent,native:x.native.filePath,loaded:x.loaded.length}));
