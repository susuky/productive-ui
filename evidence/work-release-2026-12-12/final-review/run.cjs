const fs=require('fs'), path=require('path'), {chromium}=require('playwright'),http=require('http');
const server=http.createServer((req,res)=>{
let file=path.resolve('docs','.'+decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));
if (!file.startsWith(path.resolve('docs')+'/')){res.writeHead(403);res.end();return}
if(file.endsWith('/')||fs.statSync(file,{throwIfNoEntry:false})?.isDirectory())file+='/index.html';
if(!fs.existsSync(file)){res.writeHead(404);res.end('missing');return}
const type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.csv':'text/csv'};
res.writeHead(200,{'Content-Type':type[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res)
});
async function run(label,test,targets=[[1440,900],[390,640],[320,480]]){
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
browser=await chromium.launch({headless:true});
const base='http://127.0.0.1:'+server.address().port;
for(const [width,height] of targets){
const mob=width<500, dir=__dirname+'/'+label+'-'+width;
fs.mkdirSync(dir,{recursive:true});
const newctx=()=>browser.newContext({viewport:{width,height},isMobile:mob,hasTouch:mob,deviceScaleFactor:1,permissions:['clipboard-read','clipboard-write'],locale:'en-US',acceptDownloads:true});
let ctx=await newctx(),p=await ctx.newPage();
p.setDefaultTimeout(3000);
let log={},events=[];
p.on('pageerror',e=>events.push(e.message));
p.on('response',res=>{if(res.status()>=400)events.push([res.status(),res.url()])});
let L=s=>p.locator(s),act=s=>mob?L(s).tap():L(s).click(), fill=(s,x)=>L(s).fill(String(x)),wait=(ms=60)=>p.waitForTimeout(ms),ev=fn=>p.evaluate(fn), save=(f,obj)=>fs.writeFileSync(dir+'/'+f+'.json',JSON.stringify(obj,null,2));
const shot=async(f,fullPage=false)=>{await wait(60);await p.screenshot({path:dir+'/'+f+'.png',fullPage,animations:'disabled'});let b=await ev(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight,scrollY]);if(b[2]>width)events.push(['overflow',f,b]);(log.screens??={})[f]=b};
let dl=async(s,n)=>{let [d]=await Promise.all([p.waitForEvent('download'),act(s)]);await d.saveAs(dir+'/'+n+'.json'); return JSON.parse(fs.readFileSync(dir+'/'+n+'.json'))};
let go=async path=>{await p.goto(base+path);await p.evaluate(()=>document.fonts.ready)};
let offline=async()=>{await ev(()=>navigator.serviceWorker.ready.then(()=>true)); await wait(130);await ctx.setOffline(true);const response=await p.reload();log.offline=[response.status(),response.fromServiceWorker()]};
try{await test({newctx,ctx,p,base,dir,mob,width,height,events,L,act,fill,wait,ev,save,shot,dl,go,offline,log});}
catch(e){log.error=e.stack;await shot('exception').catch(()=>{});}
log.events=events;save('journey',log);
console.log(label,width,JSON.stringify({...log,screens:undefined}).slice(0,3400));
await ctx.close()
}}
finally{await browser?.close();server.close()}
}
module.exports=run;
