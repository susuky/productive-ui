const {chromium}=require("playwright"),http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const types={'.png':'image/png','.css':'text/css','.html':'text/html','.js':'application/javascript','.svg':'image/svg+xml','.json':'application/json','.wasm':'application/wasm','.jpg':'image/jpeg'};
module.exports=async function use(run){
const server=http.createServer((q,r)=>{
 const [,key,...tail]=new URL(q.url,'http://localhost').pathname.split('/');
 const base=key==='paint'?'site':key==='original'?'input/product':'';
 const f=path.join(base,decodeURIComponent(tail.join('/'))||'index.html');
 if(!base||!f.startsWith(base+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404);return r.end()}
 r.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)
});
await new Promise(a=>server.listen(0,'127.0.0.1',a));
let browser;
try{
 const host='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({headless:true,args:['--disable-gpu']});
 async function visit(width,root='paint'){
 const phone=width<500, height=width==320?480:width==390?640:900;
 const ctx=await browser.newContext({locale:'en-US',viewport:{width,height},isMobile:phone,hasTouch:phone,deviceScaleFactor:1,acceptDownloads:true});
 await ctx.route('**/*',route=>route.request().url().startsWith(host+'/')?route.continue():route.abort());
 const p=await ctx.newPage();p.setDefaultTimeout(3500);
 p.on('pageerror',e=>console.log('pageerror',e.stack));p.on("response",r=>r.status()>=400&&console.log('http',r.url(),r.status()));
 await p.goto(host+'/'+root+'/');await p.waitForFunction(()=>window.AppConfig?.layer);await p.waitForTimeout(150);
 console.log('viewport',await p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,navigator.maxTouchPoints]));
 p.shot=name=>p.screenshot({path:'output/'+name+'-'+width+'.png'});
 p.act=selector=>p.locator(selector)[phone?'tap':'click']();
 p.choose=async (trigger,what)=>{const chooser=p.waitForEvent('filechooser');await p.waitForTimeout(100);await trigger();const ch=await chooser;await ch.setFiles(what);await p.waitForTimeout(350)};
 p.dl=async(trigger,name)=>{const [d]=await Promise.all([p.waitForEvent('download'),trigger()]); console.log('file',d.suggestedFilename()); await d.saveAs('output/'+name)};
 p.snap=()=>p.evaluate(()=>({canvas:[AppConfig.WIDTH,AppConfig.HEIGHT],zoom:AppConfig.ZOOM,tool:AppConfig.TOOL.name,active:AppConfig.layer.id,layers:AppConfig.layers.map(l=>[l.name,l.visible]),history:State.action_history?.map(h=>h.action_id),index:State.action_history_index,focus:document.activeElement.id}));
 return p;
 }
 await run(visit)
}finally{await browser?.close();server.closeAllConnections();server.close()}
};
