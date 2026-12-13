'use strict';
const {chromium}=require('playwright');
const fs=require('node:fs'), path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{isDeepStrictEqual:eq}=require('node:util');
const cwd=__dirname;
const site=path.resolve(process.env.SITE||path.join(cwd,'site'));
const out=path.resolve(process.env.OUT||path.join(cwd,'runs',new Date().toISOString().replace(/[:.]/g,'-')));
fs.mkdirSync(out,{recursive:true});
function record(name,data){fs.writeFileSync(path.join(out,name),JSON.stringify(data,null,2)+'\n')}
const sample=JSON.parse(fs.readFileSync(path.join(site,'sample.json')));
let browser, url;
const labels={desktop:[1376,856],phone:[390,844],compact:[320,568],short:[360,420]};
async function serverRun(body){
 const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const f=path.join(site,pathname==='/'?'index.html':pathname);
  if(!f.startsWith(site+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':({'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'})[path.extname(f)]||'application/octet-stream'});
  fs.createReadStream(f).pipe(res);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));url='http://127.0.0.1:'+server.address().port+'/';
 try{browser=await chromium.launch({headless:true,args:['--disable-gpu']});console.log(browser.version(),out);await body()}
 finally{await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r))}
}
async function context(size){
 const [width,height]=labels[size];
 const c=await browser.newContext({viewport:{width,height},isMobile:size!=='desktop',hasTouch:size!=='desktop',acceptDownloads:true});
 c.setDefaultTimeout(4000);
 c.on('page',p=>p.on('pageerror',e=>console.error('PAGE ERROR',e.stack)));
 return c;
}
async function openPage(c){
 const p=await c.newPage();await p.goto(url);await p.locator('#sessions button:visible').first().waitFor();return p;
}
const click=(p,selector)=>p.locator(selector).click();
const files=async p=>{if(!(await p.locator('#export-workspace').isVisible()))await click(p,'#files summary')};
async function download(p,label,format='json'){
 await files(p);
 const awaited=p.waitForEvent('download');
 await click(p,format==='json'?'#export-workspace':'#export-csv');
 const d=await awaited,f=path.join(out,label+'.'+format);
 await d.saveAs(f);return format==='json'?JSON.parse(fs.readFileSync(f,'utf8')):fs.readFileSync(f,'utf8');
}
serverRun(async()=>{
 for(const size of ['desktop','short']){
 const c=await context(size),p=await openPage(c);
 console.log(size,await p.locator('#sessions > *').first().ariaSnapshot(),await p.locator('#sessions > *').first().evaluate(x=>x.outerHTML));
 const initial=await download(p,size+'-initial');
 console.log('initial',Object.keys(initial),eq(initial.sessions,sample.sessions),initial.history.length,initial.view);
 await c.close();
 }
}).catch(e=>{console.error(e);process.exitCode=1})
