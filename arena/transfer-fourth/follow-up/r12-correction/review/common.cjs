const fs = require('node:fs'), path=require('node:path'), {chromium}=require('playwright');
const out=(n)=>path.resolve(__dirname,n), save=(n,b)=>{fs.mkdirSync(path.dirname(out(n)),{recursive:true});fs.writeFileSync(out(n),typeof b==='string'||Buffer.isBuffer(b)?b:JSON.stringify(b,null,2))}, load=n=>JSON.parse(fs.readFileSync(out(n)));
const url='https://susuky.github.io/productive-ui/arena/', study=url+'transfer-fourth-study.html';
const start=()=>chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
const opts=w=>({viewport:{width:w,height:w===320?680:w===390?844:930},isMobile:w<=390,hasTouch:w<=390,acceptDownloads:true});
const shot=(p,n,fullPage=false)=>p.screenshot({path:out(n+'.png'),fullPage});
const pause=t=>new Promise(r=>setTimeout(r,t));
async function snapshot(p){return p.evaluate(()=>({url:location.href,width:innerWidth,content:document.body.scrollWidth,text:document.body.innerText,controls:Array.from(document.querySelectorAll('a,button,input,select,textarea,summary,[role="button"]')).filter(n=>n.getClientRects().length).map(n=>[n.tagName,n.textContent.trim().slice(0,80),n.href||n.getAttribute('aria-label')||n.title||n.placeholder||'',n.id])}))}
module.exports={fs,path,out,save,load,url,study,start,opts,shot,pause,snapshot};
const root=path.resolve(__dirname,'..'), sample=path.join(root,'before/map-rounds/original/samples/round.json'), canonical=JSON.parse(fs.readFileSync(sample));
async function run(fn) {
const http=require('node:http'),server=http.createServer((req,res)=>{const n=decodeURIComponent(new URL(req.url,'http://localhost').pathname.slice(1));const f=path.join(root,n||'after/map-rounds/V23/index.html');if(!f.startsWith(root+'/after/map-rounds/V23/')&&!f.startsWith(root+'/before/map-rounds/original/')){res.writeHead(404);res.end();return}
fs.readFile(f,(e,v)=>{if(e){res.writeHead(404);res.end();return}res.setHeader('content-type',({'.svg':'image/svg+xml','.css':'text/css','.js':'application/javascript','.png':'image/png','.html':'text/html; charset=utf-8'})[path.extname(f)]||'application/octet-stream');res.end(v)})});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let b;try{b=await start();await fn(b,'http://127.0.0.1:'+server.address().port+'/')}finally{if(b)await b.close();server.close();server.closeAllConnections()}}
Object.assign(module.exports,{root,sample,canonical,run});
