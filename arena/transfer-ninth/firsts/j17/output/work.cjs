const {chromium} = require('playwright'), fs = require('node:fs'), http=require('node:http'), path=require('node:path'), assert=require('node:assert/strict')
const out=p=>'output/'+p
const original=lang=>JSON.parse(fs.readFileSync('input/inputs/catalogs/'+lang+'.json'))
const size=p=>p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight])
const stored=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('gallery-desk/current-v1')))
const shot=(p,name)=>p.screenshot({path:out(name+'.png')})
async function download(p,id,name){
 const [d]=await Promise.all([p.waitForEvent('download'),p.click('#'+id)])
 const file=out(name+'-'+d.suggestedFilename());await d.saveAs(file)
 return {file,data:JSON.parse(fs.readFileSync(file))}
}
async function openFile(p,id,file){
 const [f]=await Promise.all([p.waitForEvent('filechooser'),p.click('#'+id)])
 await f.setFiles(file)
}
async function run(fn){
 const server=http.createServer((req,res)=>{
  let url=new URL(req.url,'http://127.0.0.1').pathname
  if(url.endsWith('/'))url+='index.html'
  let file=url.replace(/^\/desk\//,'site/')
  if(!file.startsWith('site/\/')&&!file.startsWith('site/')){res.writeHead(404).end();return}
  fs.readFile(file,(err,b)=>err?res.writeHead(404).end():res.writeHead(200,{'content-type':{'.css':'text/css','.json':'application/json','.js':'text/javascript','.html':'text/html; charset=utf-8'}[path.extname(file)]||'application/octet-stream'}).end(b))
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const origin='http://127.0.0.1:'+server.address().port, base=origin+'/desk/'
 let b
 const faults=[]
 try {
  b=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
  console.log('Chromium',b.version())
  async function page(width=1440,height={1440:900,390:640,320:480}[width]){
   const ctx=await b.newContext({locale:'en-US',viewport:{width,height},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600,serviceWorkers:'block'})
   await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin===origin)return r.continue();faults.push(u.href);return r.abort()})
   const p=await ctx.newPage()
   p.setDefaultTimeout(3500)
   p.on('pageerror',e=>{console.error('pageerror',e.message);faults.push(e.message)})
   return p
  }
  await fn({base,page})
  assert.deepEqual(faults,[])
 }finally{if(b)await b.close();server.closeAllConnections();server.close()}
}
module.exports={out,original,size,stored,shot,download,run,openFile,assert,fs}
