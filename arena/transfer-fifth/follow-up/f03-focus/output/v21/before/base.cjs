'use strict'
const {chromium}=require('playwright'), fs=require('node:fs'), path=require('node:path'), http=require('node:http')
const site=path.resolve(process.env.SITE||path.join(__dirname,'../reviewed-v20/site')), upstream=path.resolve(process.env.UPSTREAM||path.join(__dirname,'../../../../../../arena/transfer-fifth/inputs/svg-palettes/app/dist/editor'))
const out=path.resolve(process.env.OUT||__dirname)
fs.mkdirSync(out,{recursive:true})
const file=name=>path.join(out,name)
const write=(f,data)=>fs.writeFileSync(file(f),typeof data==='string'?data:JSON.stringify(data,null,2)+'\n')
const serve=root=>new Promise(resolve=>{
 const server=http.createServer((req,res)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname))
  if(!f.startsWith(root+path.sep))return res.writeHead(404).end()
  fs.readFile(f,(error,data)=>{if(error)return res.writeHead(404).end()
   res.setHeader('Content-Type',({'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.html':'text/html','.json':'application/json','.png':'image/png','.woff2':'font/woff2'})[path.extname(f)]||'application/octet-stream');res.end(data)})
 }).listen(0,'127.0.0.1',()=>resolve(server))
})
async function run(start,{old=false,width=1440,label='pilot'}={}){
 let b,s=await serve(old?upstream:site)
 const url='http://127.0.0.1:'+s.address().port+'/index.html', touch=width!==1440, height=({1440:900,390:640,320:480})[width], events=[], log=(name,data)=>{events.push({name,data});write(label+'.json',events)}
 const fresh=async()=>{
  const c=await b.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,permissions:['clipboard-read','clipboard-write'],acceptDownloads:true})
  const p=await c.newPage()
  await p.addInitScript(()=>{delete window.showOpenFilePicker;delete window.showSaveFilePicker})
  p.setDefaultTimeout(2800)
  p.on('pageerror',e=>log('pageerror',String(e))).on('console',m=>{if(m.type()==='error')log('error',m.text().slice(0,200))}).on('dialog',d=>{log('dialog',d.message());d.accept()})
  const cd=await c.newCDPSession(p), loc=s=>typeof s==='string'?p.locator(s).first():s
  const click=async s=>touch?loc(s).tap():loc(s).click()
  const key=async k=>p.keyboard.press(k), shot=async n=>p.screenshot({path:file(label+'-'+n+'.png')})
  const dump=async (expr='input,button,select,textarea,[role=button],[title],#svgcontent')=>p.locator(expr).evaluateAll(els=>els.map(e=>{
    const r=e.getBoundingClientRect()
    if(r.width*r.height===0||getComputedStyle(e).visibility==='hidden')return
    const par=e.getRootNode().host
    return [(par?par.id+'/':'')+e.localName+'#'+e.id,e.getAttribute('role')||'',e.title||e.getAttribute('aria-label')||e.textContent.trim().slice(0,20)||e.value,[r.x,r.y,r.width,r.height].map(Math.round)].join(' ')
  }).filter(Boolean).join('\n'))
  await p.goto(url);await p.waitForSelector('#svgcontent',{state:'attached',timeout:15000});await p.waitForLoadState('networkidle')
  log('open',{width,height,old,actual:await p.evaluate(()=>[innerWidth,innerHeight])})
  return {c,p,cd,click,key,shot,dump,loc}
 }
 try{
  b=await chromium.launch({headless:true,args:['--disable-gpu']})
  await start({...await fresh(),fresh,touch,width,height,old,label,log,events})
 }catch(e){log('STOP',e.stack);console.error(label,e.stack);process.exitCode=1}
 finally{await b?.close();s.closeAllConnections();s.close()}
}
module.exports={run,file,write,fs,path}

