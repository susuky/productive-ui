const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const base=path.resolve('../..'), sample=path.resolve(base,'original/sample.json'), aliases=['Y04','Y32','Y31','Y30'],dims=[[1440,900],[390,640],[320,480]]
const portdir=path.resolve('.'), write=(f,j)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(j,null,2)+'\n')}
async function main(run){
 let root, b, s=http.createServer((req,res)=>{
 let file=path.join(base,root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 let mt={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',ttf:'font/ttf',woff2:'font/woff2',png:'image/png'}[path.extname(file).slice(1)]||'application/octet-stream'
 res.writeHead(200,{'Content-Type':mt,'Cache-Control':'no-store'});fs.createReadStream(file).pipe(res)})
 await new Promise(r=>s.listen(0,'127.0.0.1',r))
 const origin='http://127.0.0.1:'+s.address().port
 try{
 b=await chromium.launch({headless:true,args:['--no-sandbox']})
 console.log(process.version,require('playwright/package.json').version,b.version(),origin)
 const set=x=>{root=x==='original'?'original/product':x}
 async function fresh(a,wh){set(a)
 const [width,height]=wh,m=width<500,ctx=await b.newContext({locale:'en-US',viewport:{width,height},deviceScaleFactor:1,isMobile:m,hasTouch:m,serviceWorkers:'block',acceptDownloads:true})
 await ctx.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort())
 const p=await ctx.newPage();p.setDefaultTimeout(2400)
 p.on('pageerror',e=>console.log('page error',String(e).slice(0,300)))
 await p.goto(origin+'/index.html');await p.waitForTimeout(180);return p}
 await run({set,fresh,origin,b})
 }finally {if(b)await b.close();s.closeAllConnections();s.close()}
}
const vp=p=>p.evaluate(()=>({actualViewport:{width:innerWidth,height:innerHeight},visualViewportScale:visualViewport.scale,documentWidth:document.documentElement.scrollWidth,documentHeight:document.documentElement.scrollHeight}))
const ctrls=(p,sel='button,a,input,textarea,select,summary,[role=button],label')=>p.locator(sel).evaluateAll(els=>els.filter(e=>e.getBoundingClientRect().height&&getComputedStyle(e).visibility!='hidden').map(e=>(e.id?'#'+e.id:e.nodeName.toLowerCase())+(e.type?'['+e.type+']':'')+':'+[e.title,e.getAttribute('aria-label'),e.placeholder,e.innerText?.trim().replace(/\s+/g,' ').slice(0,100)].filter(Boolean).join('/')))
const txt=p=>p.locator('body').innerText()
async function probe(p,len=1300){ console.log(await vp(p)); console.log((await txt(p)).slice(0,len)); console.log((await ctrls(p)).slice(0,28).join(' | ')) }
module.exports={main,vp,ctrls,probe,sample,aliases,dims,write,fs,path,txt}
