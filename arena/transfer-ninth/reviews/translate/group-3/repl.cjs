const {chromium}=require("playwright"),fs=require("node:fs"),http=require("node:http"),path=require("node:path"),readline=require('node:readline');
const root=path.resolve('../..'),prefix='/blind/translate/',entries=JSON.parse(fs.readFileSync('../../comparison.json')).groups[2].entries,aliases=entries.map(t=>t.alias),now=()=>new Date().toISOString(),store=(f,o)=>fs.writeFileSync(f,JSON.stringify(o,null,2)+'\n'),log=console.log,wait=t=>new Promise(r=>setTimeout(r,t)),dims=[[1440,900],[390,640],[320,480]];
let browser,server,origin,ctx,p,w,h,mob,alias,operate=[],dir,events=[],obs,dl=[],auto=1,seq=0;
const options=()=>({viewport:{width:w,height:h},deviceScaleFactor:1,locale:'en-US',isMobile:mob,hasTouch:mob,acceptDownloads:true,serviceWorkers:'block',permissions:['clipboard-read','clipboard-write']});
async function start(){
 server=http.createServer((req,res)=>{
 const loc=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 let rel=loc.slice(prefix.length);
 if(!loc.startsWith(prefix)||!aliases.concat("original").includes(rel.split('/')[0])||rel.includes('..')){res.writeHead(403);return res.end()}
 if(rel.endsWith('/'))rel+='index.html';
 let f=path.join(root,rel);
 let type=({html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',json:'application/json',mjs:'text/javascript',svg:'image/svg+xml',ico:'image/x-icon',woff2:'font/woff2',jpg:'image/jpeg',png:'image/png'})[f.split('.').pop()]||'application/octet-stream';
 fs.readFile(f,(e,v)=>{res.writeHead(e?404:200,{'Content-Type':type});res.end(e?'404':v)})
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));origin='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']});
 log(browser.version(),origin)
}
function record(type,value){let v={at:now(),type,value};events.push(v);fs.appendFileSync(dir+'/actions.ndjson',JSON.stringify(v)+'\n')}
async function fresh(){if(ctx)await ctx.close();ctx=await browser.newContext(options());
 await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')||/^(blob:|data:)/.test(r.request().url())?r.continue():r.abort());
 record("new context",options())}
async function open(a=alias,sub='index.html'){
 if(p&&!p.isClosed())await p.close();
 p=await ctx.newPage();p.setDefaultTimeout(1700);
 p.on('dialog',async d=>{record(d.type(),[d.message(),auto?'accept':'dismiss']);log('dialog',d.message());await(auto?d.accept():d.dismiss())});
 let url=origin+prefix+a+'/'+sub;record('open',url);
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:10000});await wait(360);
}
const viewport=()=>p.evaluate(()=>({width:innerWidth,height:innerHeight,scale:visualViewport.scale,visualWidth:visualViewport.width,visualHeight:visualViewport.height}));
const ax=async()=>log(await p.locator("body").ariaSnapshot());
async function init(a,n=0,phase='visual'){
 alias=a;[w,h]=dims[n];mob=!!n;dir=phase+'/'+alias+'/'+w+'x'+h;fs.mkdirSync(dir,{recursive:true});events=[];dl=[];seq=0;
 obs={startedAt:now(),configuredViewport:options().viewport,actualViewport:null,steps:[]};operate.push([alias,w,h]);
 await fresh();await open();obs.actualViewport=await viewport();log(obs.actualViewport);
}
async function shot(step,observation,status='observed',ms=2600){
 let start=Date.now();await wait(ms);let waitMs=Date.now()-start;
 let screenshot='TV'+step+'.png';await p.screenshot({path:dir+'/'+screenshot});
 let info={step,state:'TV'+step,status,screenshot,waitMs,observation,actualViewport:await viewport(),at:now()};
 obs.steps.push(info);record("capture",info);store(dir+'/observed.json',obs);log('shot',dir,screenshot)
}
async function stop(){if(ctx)await ctx.close();await browser.close();server.close();process.exit(0)}
const key=async(k)=>{record('key',k);await p.keyboard.press(k)},type=async(s)=>{record('input',s);await p.keyboard.insertText(s)},focus=()=>p.locator(':focus').first(),foc=async()=>log(await focus().ariaSnapshot({timeout:500}).catch(()=>'-')),text=(s)=>p.getByText(s,{exact:true}).filter({visible:true}).first(),role=(r,name)=>p.getByRole(r,{name,exact:true}).first(),btn=s=>role('button',s),edit=()=>p.getByRole('textbox').last(),view=async()=>log((await p.locator('body').innerText()).slice(0,1300));
async function tab(t,back=false,lim=90){await t.waitFor({state:'visible'});let desc=(await t.ariaSnapshot()).slice(0,130);let n=0;
 while(!await t.evaluate(e=>e===document.activeElement||e.contains(document.activeElement)||document.activeElement?.contains(e)&&document.activeElement!==document.body)){
 if(n++===lim){record('Tab blocked',desc);throw Error('No focus on '+desc)}await p.keyboard.press(back?'Shift+Tab':'Tab')}
 record('tab',{n,back,desc});return n}
async function tap(t){await t.waitFor({state:'visible'});record("tap",(await t.ariaSnapshot()).slice(0,120));await t.tap()}
async function go(t,back=false){if(typeof t==='string')t=text(t);
 if(mob)await tap(t);else {await tab(t,back);await key('Enter')}await wait(95)}
async function set(t,s,back=false){if(mob)await tap(t);else await tab(t,back);await key("Control+a");if(s)await type(s);else await key("Backspace");await wait(70)}
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
async function main(){
 await start();await init('Z13');await ax();
 for await (const line of readline.createInterface({input:process.stdin})){
 try{await eval('(async()=>{'+line+'})()')}catch(e){log(e.message.slice(0,450));if(dir)record('exception',e.message.slice(0,450))} log('end');
 }}
main().catch(e=>{console.error(e);process.exit(1)})
