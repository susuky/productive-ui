const {chromium}=require('playwright'), fs=require('node:fs'), path=require('node:path'), http=require('node:http')
const C=JSON.parse(fs.readFileSync('comparison.json')), base=process.cwd(), home=path.join(base,'review'),file=p=>path.join(home,p), now=()=>new Date().toISOString(), save=(p,x)=>fs.writeFileSync(file(p),JSON.stringify(x,null,2)+'\n')
const run=async(fn)=>{
let versionDir="original";const server=http.createServer((req,res)=>{const url=decodeURIComponent(new URL(req.url,'http://localhost').pathname),p=path.resolve(base,'.'+url.replace(/^\/original\//,'/'+versionDir+'/'));if(!['G12','G47','original'].some(id=>p.startsWith(path.join(base,id)+'/'))||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);res.end();return}res.setHeader('Content-Type',({'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.html':'text/html','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'})[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res)})
await new Promise(r=>server.listen(46139,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;let browser
try{browser=await chromium.launch({headless:true,args:['--disable-gpu']})
const launch=async(id,width,events=[])=>{let {height,mobile}=C.viewports.find(v=>v.width===width)
const ctx=await browser.newContext({locale:'en-US',deviceScaleFactor:1,viewport:{width,height},isMobile:mobile,hasTouch:mobile,acceptDownloads:true,serviceWorkers:'block'})
await ctx.route('**/*',route=>{const u=route.request().url();if(u.startsWith(origin+'/')||/^(blob:|data:)/.test(u))return route.continue();events.push({at:now(),deny:u});return route.abort()})
const p=await ctx.newPage();p.on('pageerror',err=>events.push({error:String(err),at:now()}));p.setDefaultTimeout(3500)
const url=origin+'/'+id+'/index.html';await p.goto(url);events.push({at:now(),context:'fresh',id,width,height,mobile,url});return p}
await fn(launch,browser.version(),id=>{versionDir=id})
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}}
module.exports={fs,path,base,home,file,now,save,C,run}
