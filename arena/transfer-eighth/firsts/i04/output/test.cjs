module.exports=async function run(test){
 const fs=require('node:fs'), {chromium}=require('playwright'),http=require('node:http')
 const server=http.createServer((req,res)=>{
   const file=req.url.split('/').at(-1)||'index.html'
   if(!['index.html','app.js','desk.css'].includes(file)){res.writeHead(404);return res.end()}
   res.setHeader('Content-Type',({'index.html':'text/html','app.js':'application/javascript','desk.css':'text/css'})[file]+'; charset=utf-8')
   res.end(fs.readFileSync('site/'+file))
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const origin='http://127.0.0.1:'+server.address().port,url=origin+'/theatre/show/'
 let browser=await chromium.launch({args:['--disable-gpu']})
 const failures=[]
 async function page(w,h,context){
   const c=context||await browser.newContext({viewport:{width:w,height:h},locale:'en-US',deviceScaleFactor:1,isMobile:w<700,hasTouch:w<700})
   const p=await c.newPage()
   p.setDefaultTimeout(2400)
   p.on('pageerror',e=>{console.error(e);failures.push(String(e))})
   p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
   await p.route('**/*',r=>{if(r.request().url().startsWith(origin))return r.continue();failures.push(r.request().url());return r.abort()})
   await p.goto(url)
   console.log(await p.evaluate(()=>({viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,width:document.body.scrollWidth,rows:document.querySelectorAll('.row').length})))
   return p
 }
 const shot=(p,name)=>p.screenshot({path:'output/'+name+'.png'})
 try{await test({page,shot,browser,url}); if(failures.length)throw Error(failures.join(','))}
 catch(e){console.error(e);process.exitCode=1}
 finally{await browser.close();server.close()}
}
