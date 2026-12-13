'use strict';
const {chromium}=require('playwright'), fs=require('node:fs'), path=require('node:path'), http=require('node:http');
const root=path.resolve(__dirname,'..');
const meta=JSON.parse(fs.readFileSync(path.join(root,'source.json'),'utf8'));
async function run(label,body){
 const dir=path.resolve(__dirname,process.env.REVIEW_OUTPUT||label);
 if (!dir.startsWith(__dirname+'/')) throw Error('Only write in review/');
 fs.mkdirSync(dir,{recursive:false});
 const f=n=>path.join(dir,n);
 function write(n,obj){fs.writeFileSync(f(n),typeof obj==='string'?obj:JSON.stringify(obj,null,2)+'\n')}
 const log=(...values)=>fs.appendFileSync(f('events.ndjson'),JSON.stringify([new Date().toISOString(),...values])+'\n');
 const srv=http.createServer((req,res)=>{
  const rel=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname.slice(1));
  if(!/^(?:candidate|baseline)\/docs\/apps\/mend\//.test(rel)||rel.includes('..')||!fs.existsSync(path.join(root,rel))){log("missing",rel);res.writeHead(404).end();return}
  const type=({'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'})[path.extname(rel)]||'application/octet-stream';
  res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});fs.createReadStream(path.join(root,rel)).pipe(res)
 });
 await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
 const base='http://127.0.0.1:'+srv.address().port+'/', candidate=base+meta.candidateEntry, baseline=base+meta.baselineEntry;
 let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:'/usr/bin/google-chrome'});
  const env={...meta,browser:browser.version(),node:process.version,url:base,startedAt:new Date().toISOString(),tokens:null,cost:null};
  write('env.json',env);
  if(!env.browser.startsWith('152.')) throw Error('Requires 152');
  async function context(width=1440){
   const ctx=await browser.newContext({viewport:{width,height:({1440:900,390:844,320:568})[width]},hasTouch:width<500,isMobile:width<500,acceptDownloads:true});
   ctx.setDefaultTimeout(3500);
   ctx.on('page',p=>{p.on('pageerror',e=>log('pageerror',String(e)));p.on('console',e=>e.type()==='error'&&log('console',e.text()))});
   return ctx;
  }
  const page=async (ctx,url=candidate)=>{const p=await ctx.newPage();await p.goto(url);return p};
  async function shot(p,n,fullPage=false){await p.screenshot({path:f(n+'.png'),fullPage});write(n+'.txt',await p.locator('body').ariaSnapshot());log('screen',n,await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,innerHeight,document.documentElement.scrollHeight]))}
  await body({context,page,shot,f,log,write,env,candidate,baseline,dir,browser});
 }catch(e){log('error',String(e.stack));let i=0;for(const c of browser?.contexts()||[])for(const p of c.pages())try{await p.screenshot({path:f('failure-'+ ++i +'.png')});write('failure-'+i+'.txt',await p.locator('body').ariaSnapshot())}catch{} throw e}
 finally{await browser?.close();srv.closeAllConnections();await new Promise(ok=>srv.close(ok));log('closed')}
}
run('network-check', async({context,page,shot})=>{ const c=await context(),p=await page(c);await shot(p,'entry');await p.getByRole("button",{name:"Edit Toasters & kettles",exact:true}).click();await shot(p,"dialog")})
