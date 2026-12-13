const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const cases=[[1440,900],[390,640],[320,480]]
const server=http.createServer((req,res)=>{
  let name=req.url.slice('/nested/meet/'.length)||'index.html'
  if(!/^[\w.-]+$/.test(name)||!fs.existsSync('site/'+name)){res.writeHead(404).end();return}
  const type={js:'text/javascript',html:'text/html',svg:'image/svg+xml',css:'text/css',json:'application/json',csv:'text/csv'}[name.split('.').pop()]
  res.writeHead(200,{'Content-Type':type+';charset=utf-8'});res.end(fs.readFileSync('site/'+name))
})
const main=async fn=>{
  await new Promise(res=>server.listen(0,'127.0.0.1',res))
  let browser
  try{
    browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--no-sandbox','--disable-gpu']})
    let origin='http://127.0.0.1:'+server.address().port,url=origin+'/nested/meet/'
    await Promise.allSettled(cases.map(async([width,height])=>{
      const mobile=width!==1440
      async function context(){
        const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'en-US',acceptDownloads:true})
        await ctx.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort())
        ctx.setDefaultTimeout(3500)
        ctx.on('page',p=>p.on('pageerror',err=>console.error(width,err.message)))
        return ctx
      }
      await fn({width,height,mobile,context,url})
      console.log('ok',width)
    })).then(results=>{for(const s of results)if(s.status==='rejected'){console.error(s.reason);process.exitCode=1}})
  }finally{await browser?.close();server.close()}
}
module.exports={main,assert,fs}

