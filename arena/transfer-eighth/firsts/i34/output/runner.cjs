const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http')
const assert=require('node:assert/strict')
const dims = [[1440,900],[390,640],[320,480]]
const getSaved = p=>p.evaluate(()=>JSON.parse(localStorage.getItem('cue-desk:/stage/app/')))
const ready = p=>p.locator('#active h2').waitFor()
async function run(fn){
 const errors=[]
 const server=http.createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname
  const file=path.replace('/stage/app/','') || 'index.html'
  if(!/^[\w.-]+$/.test(file)||!fs.existsSync('site/'+file)){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',({css:'text/css',js:'text/javascript',html:'text/html',json:'application/json'})[file.split('.').pop()]+'; charset=utf-8')
  res.end(fs.readFileSync('site/'+file))
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const origin='http://127.0.0.1:'+server.address().port,url=origin+'/stage/app/'
 let browser
 try {
  browser=await chromium.launch({args:['--disable-gpu']})
  async function context([width,height]){
   const phone=width<800
   const c=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:phone,hasTouch:phone})
   await c.route('**/*',r=>{if(new URL(r.request().url()).origin!==origin){errors.push(r.request().url());return r.abort()}return r.continue()})
   const page=async()=>{const p=await c.newPage()
     p.setDefaultTimeout(4000)
     p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
     await p.goto(url);await ready(p)
     return p}
   return {c,page,p:await page()}
  }
  await fn({context,dims,getSaved,ready,url,assert})
  assert.deepEqual(errors,[])
 }finally{if(browser)await browser.close();server.close()}
}
module.exports=run
