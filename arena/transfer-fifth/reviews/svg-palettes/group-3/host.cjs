const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const root=path.resolve(__dirname,'../..'),entries=['Z25','Z20','Z23','Z11'],sizes=[[1440,900],[390,640],[320,480]]
function save(fn,d){fs.mkdirSync(path.dirname(fn),{recursive:true});fs.writeFileSync(fn,JSON.stringify(d,null,2)+'\n')}
async function run(fn){
process.chdir(__dirname)
const serve=http.createServer((req,res)=>{
let p=path.join(root,decodeURIComponent(req.url.split('?')[0]));let mime={'.css':'text/css','.svg':'image/svg+xml','.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.json':'application/json','.woff2':'font/woff2','.wasm':'application/wasm'}
if(!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);res.end();return}
res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(res)})
await new Promise(r=>serve.listen(0,'127.0.0.1',r))
const b=await chromium.launch({executablePath:process.env.CHROME||'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-dev-shm-usage']})
let start=async (a,[width,height],errors=[])=>{let m=width<500,c=await b.newContext({locale:'en-US',viewport:{width,height},isMobile:m,hasTouch:m,acceptDownloads:true}),p=await c.newPage()
p.setDefaultTimeout(2400);p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push([e.text(),new URL(e.location().url||'about:blank').pathname])})
p.on('dialog',d=>d.accept());let url='http://127.0.0.1:'+serve.address().port+'/'+a+'/index.html';await p.goto(url,{timeout:20000});return {p,c,m,url,a,width,height,errors}}
try{await fn(start,b)}finally{await b.close();serve.close()}
}
module.exports={root,run,save,entries,sizes}

