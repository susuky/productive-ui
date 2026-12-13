const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const home=path.resolve(__dirname,'../..'), data=path.resolve(home,'original/samples/evening.json'), sample=JSON.parse(fs.readFileSync(data));
const names=JSON.parse(fs.readFileSync(path.join(home,'comparison.json'))).groups.find(g=>g.group===1).entries.map(x=>x.alias);
const sizes=JSON.parse(fs.readFileSync(path.join(home,'review.json'))).viewports;
const write=(name,obj)=>{fs.mkdirSync(path.dirname(name),{recursive:true});fs.writeFileSync(name,JSON.stringify(obj,null,2)+'\n')};
const now=()=>new Date().toISOString();
const serve=async(fn)=>{
const server=http.createServer((req,res)=>{
let requestPath=new URL(req.url,'http://localhost').pathname.split('/').slice(1);
const pn=requestPath.shift();if(![...names,'original'].includes(pn))return res.writeHead(404).end();
const source=path.resolve(home,pn==='original'?'original/app':pn,...requestPath);
const typ={'.css':'text/css','.html':'text/html','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'}[path.extname(source)]||'application/octet-stream';
fs.readFile(source,(err,v)=>{if(err)return res.writeHead(404).end();res.writeHead(200,{'content-type':typ+'; charset=utf-8','cache-control':'no-store'});res.end(v)})});
await new Promise(done=>server.listen(0,'127.0.0.1',done));const base='http://127.0.0.1:'+server.address().port;
let b;
try{b=await chromium.launch({headless:true,args:['--disable-gpu']});
const fresh=async (a,s=0,onpage=()=>{})=>{
const [width,height]=sizes[s],c=await b.newContext({hasTouch:!!s,isMobile:!!s,viewport:{width,height},deviceScaleFactor:1,acceptDownloads:true,locale:'zh-TW'});
const p=await c.newPage();p.setDefaultTimeout(2600);p.on('dialog',async d=>{console.log('dialog',d.message());await d.accept()});
await onpage(p); await p.goto(base+'/'+a+'/index.html');await stable(p);return p};
await fn(fresh,b,base);
}finally{await b?.close();await new Promise(done=>server.close(done))}
};
async function stable(p){await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))) });await p.waitForTimeout(210)}
const aria=p=>p.locator('body').ariaSnapshot()
module.exports={serve,stable,write,now,aria,names,sizes,data,home,sample,fs,path};
