const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(process.env.COHORT_SITE||'.artifacts/joint-iteration/pages-transfer-base');
const out=path.resolve(process.env.COHORT_PROBE_OUT||'.artifacts/joint-iteration/cohort-pages-probe.json');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff':'font/woff','.woff2':'font/woff2','.txt':'text/plain'};
const server=http.createServer((req,res)=>{let url=new URL(req.url,'http://localhost').pathname;url=url.replace(/^\/productive-ui\//,'/');if(url.endsWith('/'))url+='index.html';const f=path.resolve(root,'.'+decodeURI(url));if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res)});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({args:['--disable-gpu']});const record={observedAt:new Date().toISOString(),site:root,browser:browser.version(),runs:[]};
 try{
  for(let n=1;n<=36;n++){
   const id='r'+String(n).padStart(2,'0'),ctx=await browser.newContext({viewport:{width:1440,height:900}}),p=await ctx.newPage();
   const row={id,url:origin+'/productive-ui/arena/candidates/transfer-'+id+'/index.html',errors:[],httpErrors:[]};
   p.on('pageerror',e=>row.errors.push(e.message));p.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)row.httpErrors.push({url:r.url().replace(origin,''),status:r.status(),type:r.request().resourceType()})});
   try{row.status=(await p.goto(row.url,{waitUntil:'domcontentloaded',timeout:12000})).status();await p.waitForTimeout(350);row.title=await p.title();row.visible=await p.locator('body').innerText();row.controls=await p.locator('input,textarea,button,select,[role=button]').count();}
   catch(e){row.error=String(e).split('\n')[0]}
   finally{await ctx.close();record.runs.push(row);fs.writeFileSync(out,JSON.stringify(record,null,2));console.log(id,row.status,row.controls,row.errors.length,row.httpErrors.length,row.error||'')}
  }
 }finally{await browser.close();server.closeAllConnections();server.close();record.endedAt=new Date().toISOString();fs.writeFileSync(out,JSON.stringify(record,null,2));}
})();
