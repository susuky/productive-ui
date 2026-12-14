const {chromium}=require('playwright'), http=require('node:http'),fs=require('node:fs'),assert=require('node:assert/strict')
const options=w=>({viewport:{width:w,height:w===1440?900:w===390?640:480},locale:'en-US',deviceScaleFactor:1,isMobile:w<500,hasTouch:w<500,acceptDownloads:true})
async function run(test){
 const server=http.createServer((req,res)=>{
  let file=req.url.split('?')[0].replace(/^\/site\//,'')
  if(!file)file='index.html'
  if(!/^[\w.-]+$/.test(file)||!fs.existsSync('site/'+file)){res.writeHead(404).end();return}
  const data=fs.readFileSync('site/'+file)
  const [start,end]=req.headers.range?.slice(6).split('-')||[]
  const lo=Number(start)||0,hi=end?Number(end):data.length-1
  res.setHeader('Content-Type',({'html':'text/html','js':'text/javascript','json':'application/json','css':'text/css','wav':'audio/wav'})[file.split('.').pop()]||'text/plain')
  res.setHeader('Accept-Ranges','bytes')
  res.setHeader('Content-Length',hi-lo+1)
  if(start){res.setHeader('Content-Range','bytes '+lo+'-'+hi+'/'+data.length);res.statusCode=206}
  res.end(data.subarray(lo,hi+1))
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url='http://127.0.0.1:'+server.address().port+'/site/'
 let browser
 try{
  browser=await chromium.launch({headless:true,args:['--disable-gpu']})
  const newPage=async w=>{const page=await browser.newPage(options(w))
   page.on('pageerror',e=>console.error('app error',e));page.setDefaultTimeout(3500)
   await page.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
   await page.goto(url);await page.waitForSelector('article')
   console.log('viewport',await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,navigator.language,navigator.maxTouchPoints,devicePixelRatio]));return page}
  await test(newPage,url,browser)
 }finally{await browser?.close();server.closeAllConnections();server.close()}
}
const get=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:v1')))
async function save(p,action,path){const dl=p.waitForEvent('download');await action();await (await dl).saveAs('output/'+path);return fs.readFileSync('output/'+path,'utf8')}
module.exports={run,fs,assert,get,save}
