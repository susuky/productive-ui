const {chromium}=require('playwright');
const fs=require('node:fs'), path=require('node:path'),http=require('node:http'), sa=require('node:assert/strict');
const here=__dirname,root=path.resolve(here,'../..'),sample=path.join(root,'original/sample.json'),all=['Y23','Y02','Y16','Y07'],sizes=[[1440,900],[390,640],[320,480]];
function save(f,o){fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(o,null,2)+'\n')}
const wait=ms=>new Promise(z=>setTimeout(z,ms));
async function runner(body){let site,origin,browser;
const server=http.createServer((req,res)=>{const u=new URL(req.url,origin).pathname,dir=path.join(root,site),file=path.resolve(dir,'.'+decodeURIComponent(u==='/'?'/index.html':u));if(!file.startsWith(dir+'/')||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);return res.end()}res.writeHead(200,{'Content-Type':({'.json':'application/json','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'})[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(file).pipe(res)});
await new Promise(done=>server.listen(0,'127.0.0.1',done));origin='http://127.0.0.1:'+server.address().port;
try{browser=await chromium.launch({headless:true});
console.log(new Date().toISOString(),process.version,browser.version(),origin);
async function open(alias,[width,height],actions=[],reuse=null){
site=alias;const phone=width<500,ctx=reuse||await browser.newContext({locale:'en-US',deviceScaleFactor:1,isMobile:phone,hasTouch:phone,viewport:{width,height},serviceWorkers:'block',acceptDownloads:true});
if(!reuse)await ctx.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());const p=await ctx.newPage();p.setDefaultTimeout(3300);
const log=(...s)=>actions.push(s);p.on('pageerror',error=>log('pageerror',error.message));
p.on('dialog',async d=>{log('dialog',d.message(),'accept');await d.accept()});
const view=async()=>p.evaluate(()=>({actualViewport:[innerWidth,innerHeight],visualViewportScale:window.visualViewport?.scale,scroll:[scrollX,scrollY],width:document.documentElement.scrollWidth}));
const loc=s=>typeof s==='string'?p.locator(s):s, txt=(s,x=true)=>p.getByText(s,{exact:x}),btn=name=>p.getByRole('button',{name,exact:typeof name==='string'});
const tap=async (s,label)=>{const a=loc(s);log(phone?'tap':'click',label||a.toString());if(phone)await a.tap();else await a.click();await wait(60)};
const key=async k=>{log('key',k);await p.keyboard.press(k)};
const fill=async (s,t)=>{const a=loc(s);log('fill',a.toString(),t);if(phone)await tap(a);await a.fill(t);await wait(60)};
const upload=async (s,f=sample)=>{const [fc]=await Promise.all([p.waitForEvent('filechooser'),tap(s)]);log('choose',path.relative(root,f));await fc.setFiles(f);await wait(240)};
const dl=async(s,f)=>{const [d]=await Promise.all([p.waitForEvent('download'),tap(s)]);log('download',d.suggestedFilename(),path.relative(here,f));await d.saveAs(f);await wait(130)};
const dump=async (limit=30,words=550)=>{console.log((await p.locator('body').innerText()).slice(0,words));console.log((await p.locator('button,input,select,textarea,[role=button],a,summary,label:has(input[type=file]),[role=option]').evaluateAll((items,limit)=>items.filter(e=>e.getClientRects().length && getComputedStyle(e).visibility!=='hidden').slice(0,limit).map(e=>[e.localName,e.id?'#'+e.id:e.className||'',e.getAttribute('type'),e.getAttribute('placeholder'),e.getAttribute('aria-label'),e.getAttribute('title'),e.localName==='select'?e.value:e.innerText?.trim().replace(/\s+/g,' ').slice(0,110),e.disabled?'DISABLED':''].filter(Boolean).join(' ')),limit)).join('\n'))};
const shot=async f=>{await p.screenshot({path:f})};
await p.goto(origin+'/index.html');await wait(170);log('open',alias,p.url(),await view());
return {ctx,p,loc,txt,btn,tap,key,fill,upload,dl,dump,view,shot,phone,log,actions,alias,close:()=>ctx.close()}}
await body({open,change:a=>{site=a},browser,origin});
}finally{await browser?.close();server.closeAllConnections();server.close()}}
module.exports={runner,save,here,root,sample,all,sizes,wait,path,fs,sa};
