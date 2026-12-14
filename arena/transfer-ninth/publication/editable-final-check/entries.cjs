const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const here=path.resolve('.artifacts/joint-iteration/transfer-ninth/publication/editable-final-check'),root=path.join(here,'work/editable'),out=path.join(here,'browser');
fs.mkdirSync(out,{recursive:true});
const srv=http.createServer((req,res)=>{const u=decodeURIComponent(new URL(req.url,'http://localhost').pathname),f=path.join(root,u.endsWith('/')?u+'index.html':u);if(!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'})[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));let b;const rows=[];try{
b=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
const origin='http://127.0.0.1:'+srv.address().port;
for(const id of ['j27','j30','j33','j36']){
const c=await b.newContext({viewport:{width:1440,height:900},locale:'en-US',deviceScaleFactor:1,serviceWorkers:'block'}),p=await c.newPage();p.setDefaultTimeout(6000);
const row={id,at:new Date().toISOString(),pageErrors:[],badResources:[],outsideRequests:[]};rows.push(row);
p.on('pageerror',e=>row.pageErrors.push(String(e)));p.on('response',r=>{if(r.status()>=400)row.badResources.push([r.url(),r.status()])});
await c.route('**/*',r=>{if(r.request().url().startsWith(origin+'/'))return r.continue();row.outsideRequests.push(r.request().url());return r.abort()});
try{
await p.goto(origin+'/'+id+'/site/');await p.waitForTimeout(3200);row.title=await p.title();await p.screenshot({path:path.join(out,id+'-entry.png')});
await p.getByTestId('tool-text').click();await p.mouse.click(80,210);await p.keyboard.type('Build & Check');await p.keyboard.press('Enter');
await p.getByTestId('export-button').click();await p.waitForTimeout(400);
row.exportControls=await p.locator('body').ariaSnapshot();fs.writeFileSync(path.join(out,id+'-export.txt'),row.exportControls);
await p.screenshot({path:path.join(out,id+'-export.png')});
row.status=row.pageErrors.length||row.badResources.length||row.outsideRequests.length?'failed':'opened';
}catch(e){row.status='failed';row.error=String(e);await p.screenshot({path:path.join(out,id+'-failure.png')}).catch(()=>{})}
finally{await c.close();fs.writeFileSync(path.join(out,'entries.json'),JSON.stringify({browser:b.version(),purpose:'Source rebuild publication check; not an independent comparison.',rows},null,2)+'\n')}
console.log(JSON.stringify(row));
}
}finally{if(b)await b.close();srv.closeAllConnections?.();await new Promise(r=>srv.close(r))}})().catch(e=>{console.error(e);srv.close();process.exitCode=1});
