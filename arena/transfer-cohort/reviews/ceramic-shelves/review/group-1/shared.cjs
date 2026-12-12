const {chromium}=require('playwright'), fs=require('node:fs'), path=require('node:path'), http=require('node:http')
const ROOT=path.resolve(process.env.ROOT||path.resolve(__dirname,'../..')), OUT=path.resolve(process.env.OUT||__dirname)
const {groups,viewports}=JSON.parse(fs.readFileSync(path.join(ROOT,'comparison.json'))), entries=groups[0].entries, input=JSON.parse(fs.readFileSync(path.join(ROOT,'checks.json')))
function file(p){return path.join(OUT,p)}
function save(p,x){fs.mkdirSync(path.dirname(file(p)),{recursive:true});fs.writeFileSync(file(p),typeof x==='string'?x:JSON.stringify(x,null,2)+'\n')}
const pause=(p,n=120)=>p.waitForTimeout(n)
async function snap(p,name){await p.evaluate(()=>document.fonts.ready);await pause(p,110);await p.screenshot({path:file(name+'.png'),animations:'disabled',fullPage:false})}
const visible=async p=>p.evaluate(()=>{const controls=Array.from(document.querySelectorAll('button,select,input,textarea,a,[tabindex],[role=button],label,canvas,svg')).filter(el=>el.checkVisibility()&&el.getBoundingClientRect().width>0&&el.getBoundingClientRect().height>0).map(el=>{const r=el.getBoundingClientRect();return [el.tagName,el.getAttribute('id'),el.getAttribute('aria-label')||el.getAttribute('title'),el.innerText?.slice(0,100),el.value,el.tabIndex,Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]});return {body:document.body.innerText,controls,width:document.documentElement.scrollWidth,scrollY}})
async function run(fn){const server=http.createServer((req,res)=>{const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname.slice(1));if(!['original',...entries.map(x=>x.alias)].includes(name.split('/')[0])||name.includes('..'))return res.writeHead(404).end()
const p=path.join(ROOT,name); fs.readFile(p,(err,data)=>{if(err)return res.writeHead(404).end();res.writeHead(200,{'Content-Type':({'.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'})[path.extname(name)]||'application/octet-stream'});res.end(data)})})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/'
const browser=await chromium.launch({headless:true})
async function fresh(alias,[width,height]=viewports[0],errors=[]){const mobile=width<600;const context=await browser.newContext({viewport:{width,height},screen:{width,height},deviceScaleFactor:1,hasTouch:mobile,isMobile:mobile,acceptDownloads:true,locale:'en-US'}),p=await context.newPage();p.setDefaultTimeout(2500)
p.on('pageerror',err=>errors.push(err.stack||String(err)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});await p.goto(url+(alias==='original'?'original/index.html':entries.find(e=>e.alias===alias).entry));await pause(p,150);return p}
try{await fn(fresh,url)}finally{await browser.close();server.close()}}
module.exports={ROOT,OUT,entries,viewports,input,save,file,snap,pause,visible,run}
