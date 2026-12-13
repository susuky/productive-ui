const { chromium } = require('playwright')
const { createServer } = require('node:http')
const {readFileSync,writeFileSync} = require('node:fs')
const path=require('node:path')
module.exports= async function session(run) {
 const server=createServer((req,res)=>{
   const url=new URL(req.url,'http://localhost')
   const m=url.pathname.match(/^\/deep\/(site|input\/baseline)\/(index.html|log.css|log.js)?$/)
   if(!m) {res.writeHead(404).end();return}
   const name=m[2] || 'index.html'
   res.setHeader('Content-Type',({'log.js':'text/javascript','index.html':'text/html','log.css':'text/css'})[name]+'; charset=utf-8')
   res.end(readFileSync(path.join(m[1],name)))
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 let browser
 try {
   browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
   const base='http://127.0.0.1:'+server.address().port+'/deep/'
   await run(browser,base+'site/',base+'input/baseline/')
 } finally {if(browser)await browser.close();server.close()}
}
