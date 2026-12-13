const {chromium}=require("playwright")
const fs=require('node:fs'),http=require('node:http')
const path=require('node:path')
const server=http.createServer((req,res)=>{
  let file=req.url.split('/').at(-1)||'index.html'
  if(!['index.html','app.js','core.js','style.css','offline.js'].includes(file)){
    res.statusCode=404;res.end();return
  }
  res.setHeader('Content-Type',({'js':'text/javascript','html':'text/html','css':'text/css'})[file.split('.').pop()]+'; charset=utf-8')
  res.end(fs.readFileSync('site/'+file))
})
async function run(fn){
  server.listen(0,'127.0.0.1')
  let browser
  try{
    browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--no-sandbox']})
    const url='http://127.0.0.1:'+server.address().port+'/run/f13/'
    await fn(browser,url)
  }catch(e){
    console.error(e)
    process.exitCode=1
  }finally{
    await browser?.close()
    server.close()
  }
}
module.exports={run}
