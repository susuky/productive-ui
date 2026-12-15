const { chromium }=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict'),http=require('http');
const sizes=[[1440,900],[390,640],[320,480]];
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.svg':'image/svg+xml','.json':'application/json','.css':'text/css','.wav':'audio/wav','.md':'text/plain; charset=utf-8'};
const csp="default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline'; connect-src 'self' data: blob:";
async function serve(root,extra={}){
 const dir=path.resolve(root),server=http.createServer((req,res)=>{
  const file=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  const target=extra[file] || path.resolve(dir,'.'+(file==='/'?'/index.html':file));
  if((!extra[file]&&!target.startsWith(dir+'/'))||!fs.existsSync(target)||!fs.statSync(target).isFile())return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':types[path.extname(target)]||'text/plain','Content-Security-Policy':csp,'Cache-Control':'no-store'});
  fs.createReadStream(target).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 return {base:'http://127.0.0.1:'+server.address().port,close:()=>server.close()};
}
async function trial(job, test, options={}){
 const out=options.out||'private/'+job+'/evidence',srv=await serve(options.root||'inputs/'+job,options.extra);
 const report={task:job,runs:[]},write=()=>fs.writeFileSync(path.join(out,options.log||'browser.json'),JSON.stringify(report,null,2)+'\n');
 let browser;
 try {
  browser=await chromium.launch({channel:'chromium',args:['--disable-gpu',...(options.audio?['--disable-features=AudioServiceOutOfProcess']:[])],ignoreDefaultArgs:options.audio?['--mute-audio']:[]});
  report.browser=browser.version();
  for(const [width,height] of sizes){
   const touch=width<500,item={width,height,touch,events:[],issues:[],firstFailure:null},contexts=[];
   report.runs.push(item);
   const event=(key,details)=>item.events.push([key,details]);
   const problem=(where,details)=>{item.issues.push({where,details});item.firstFailure??={where,details};};
   const fresh=async()=>{
    const ctx=await browser.newContext({viewport:{width,height},screen:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1,locale:'en-US',timezoneId:'Asia/Tokyo',permissions:['clipboard-read','clipboard-write'],serviceWorkers:'block'});
    contexts.push(ctx);
    await ctx.route('**/*',route=>{let url=route.request().url(); if(url.startsWith(srv.base+'/')||/^(data|blob):/.test(url))return route.continue();event('external blocked',url);return route.abort()});
    const p=await ctx.newPage();p.setDefaultTimeout(3300);p.on('pageerror',e=>problem('pageerror',e.message));
    p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Content Security Policy'))event('CSP',m.text())});return p;
   };
   const view=async(p,label)=>{
    const dim=await p.evaluate(()=>({width:innerWidth,height:innerHeight,visual:[visualViewport.width,visualViewport.height],scale:visualViewport.scale,dpr:devicePixelRatio,maxTouchPoints:navigator.maxTouchPoints,scroll:[scrollX,scrollY],content:[document.documentElement.scrollWidth,document.documentElement.scrollHeight]}));
    event(label,dim);
    if(dim.width!==width||dim.height!==height||dim.visual[0]!==width||dim.visual[1]!==height||!!dim.maxTouchPoints!==touch)problem('viewport '+label,dim);
    return dim
   };
   const shot=async(p,label)=>{await view(p,label);await p.screenshot({path:path.join(out,width+'-'+label+'.png'),fullPage:false})};
   const hit=(locator,opt={})=>touch?locator.tap(opt):locator.click(opt);
   try{ await test({browser,fresh,hit,view,shot,width,height,touch,event,problem,item,base:srv.base,out,assert}) }
   catch(e){problem('interrupted',e.stack);console.error(width,e.message);process.exitCode=1}
   finally{for(const ctx of contexts)await ctx.close();write()}
   console.log(width,'events',item.events.length,'firstFailure',JSON.stringify(item.firstFailure)?.slice(0,380));
  }
 } finally {if(browser)await browser.close();srv.close();write()}
}
module.exports={trial,serve,sizes,csp}
