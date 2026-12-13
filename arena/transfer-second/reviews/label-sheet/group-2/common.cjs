const fs=require('fs'),path=require('path'),http=require('http'),{chromium}=require('playwright')
process.chdir(__dirname)
const root=path.resolve('../..'),read=f=>JSON.parse(fs.readFileSync(f)),write=(f,x)=>fs.writeFileSync(f,JSON.stringify(x,null,2)+'\n'),settings=read('../../review.json'),aliases=read('../../comparison.json').groups.find(g=>g.group===2).entries.map(e=>e.alias)
const file=(a,f)=>path.resolve(a,f)
async function main(f){
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost'),p=path.join(root,decodeURIComponent(url.pathname))
  if(!aliases.some(a=>p.startsWith(path.join(root,a)+'/'))||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);res.end();return}
  res.setHeader('content-type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'})[path.extname(p)]||'application/octet-stream')
  fs.createReadStream(p).pipe(res)
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 let browser
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.REVIEW_CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu']})
  async function open(a,v=[1440,900],ctx){
   const [width,height]=v,phone=width<600
   fs.mkdirSync(a,{recursive:true})
   const c=ctx||await browser.newContext({viewport:{width,height},screen:{width,height},hasTouch:phone,isMobile:phone,deviceScaleFactor:1,acceptDownloads:true})
   let p=await c.newPage()
   p.setDefaultTimeout(3000)
   p.on('pageerror',e=>fs.appendFileSync(a+'/page-errors.log',e+'\n'))
   await p.goto('http://127.0.0.1:'+server.address().port+'/'+a+'/index.html')
   await ready(p)
   return p
  }
  await f({open,browser})
 }finally{if(browser)await browser.close();server.closeAllConnections();server.close()}
}
async function ready(p){await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(250)}
const aria=async p=>await p.locator('body').ariaSnapshot()
const shot=async (p,a,n)=>{await ready(p);await p.screenshot({path:file(a,n+'.png')})}
module.exports={fs,path,read,write,settings,aliases,file,main,ready,aria,shot}

