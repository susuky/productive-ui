const {createServer}=require('node:http'),{readFile,writeFileSync}=require('node:fs'), {chromium}=require('playwright');
module.exports=async function(test) {
 const s=createServer((req,res)=>{
   const path=req.url.replace(/^\/library\/tools\//,'')||'index.html'
   if (!/^[\w.-]+$/.test(path))return res.writeHead(404).end()
   readFile('site/'+path,(err,body)=>{if(err)return res.writeHead(404).end();res.setHeader('Content-Type',({js:'text/javascript',html:'text/html',css:'text/css',svg:'image/svg+xml'})[path.split('.').pop()]+'; charset=utf-8');res.end(body)})
 })
 await new Promise(r=>s.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+s.address().port, url=base+'/library/tools/'
 let b;
 try{
  b=await chromium.launch({headless:true,args:['--disable-gpu']})
  async function open(width=1440,stored) {
    const context=await b.newContext({viewport:{width,height:width===1440?900:width===390?640:480},isMobile:width<1000,hasTouch:width<1000,deviceScaleFactor:1,locale:'en-US',storageState:stored?{cookies:[],origins:[{origin:base,localStorage:[{name:'northbank:/library/tools/',value:JSON.stringify(stored)}]}]}:undefined})
    const p=await context.newPage();
    p.setDefaultTimeout(3200);
    p.on('pageerror',e=>console.error('ERROR:',e.message))
    await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():(console.log('Blocked',r.request().url()),r.abort()))
    await p.goto(url)
    console.log(await p.evaluate(()=>[innerWidth,innerHeight,navigator.language,navigator.maxTouchPoints,devicePixelRatio]))
    return p
  }
  await test(open)
 }catch(e){console.error(e);process.exitCode=1}finally{await b?.close();s.close()}
}
