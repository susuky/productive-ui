const {chromium}=require('playwright'),Fs=require('node:fs'),Path=require('node:path'),HTTP=require('node:http')
const out=__dirname, chrome='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
const file=s=>Path.join(out,s), save=(s,v)=>Fs.writeFileSync(file(s),typeof v==='string'?v:JSON.stringify(v,null,2)+'\n',{flag:'wx'})
async function test(root,tester) {
  const origin=Path.resolve(root)
  const mime={js:'text/javascript',css:'text/css',html:'text/html; charset=UTF-8',json:'application/json',svg:'image/svg+xml',wasm:'application/wasm',png:'image/png',jpg:'image/jpeg',webp:'image/webp',woff2:'font/woff2'}
  const server=HTTP.createServer((req,res)=>{
    let f=Path.resolve(origin,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname))
    if(!f.startsWith(origin+'/') && f!==origin) {res.writeHead(403).end();return}
    if(Fs.statSync(f,{throwIfNoEntry:false})?.isDirectory()) f=Path.join(f,'index.html')
    if(process.env.ARENA_BEFORE && ['arena/index.html','arena/arena.js'].includes(Path.relative(origin,f))) f=Path.resolve(out,'..','before-'+Path.basename(f))
    if(!Fs.existsSync(f)){res.writeHead(404).end();return}
    res.setHeader('Content-Type',mime[f.split('.').pop()]||'application/octet-stream')
    Fs.createReadStream(f).pipe(res)
  })
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const url='http://127.0.0.1:'+server.address().port+'/'
  const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--disable-gpu','--no-sandbox']})
  async function start(w,h,resource='',js=true) {
    const env=await browser.newContext({viewport:{width:w,height:h},isMobile:w<500,hasTouch:w<500,deviceScaleFactor:1,acceptDownloads:true,javaScriptEnabled:js})
    const errors=[]
    await env.route('**/*',route=>route.request().url().startsWith(url)||/^(blob:|data:)/.test(route.request().url())?route.continue():route.abort())
    env.on('page',t=>t.on('pageerror',e=>errors.push(String(e))))
    const p=await env.newPage()
    p.setDefaultTimeout(4500)
    await p.goto(new URL(resource,url).href,{waitUntil:'load'})
    await p.waitForTimeout(400)
    const shot=async name=>{const ss=file(name+'.png'); if(Fs.existsSync(ss))throw Error('Saved before '+name);await p.screenshot({path:ss})}
    const body=()=>p.locator('body').innerText()
    const act=target=>w<500?target.tap():target.click()
    const press=key=>p.keyboard.press(key)
    return {p,env,shot,body,act,press,errors}
  }
  try {await tester({start,url,browser})} finally { await browser.close();server.close() }
}
module.exports={test,file,save}

