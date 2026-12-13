const { chromium } = require('playwright')
const path = require('node:path')
const fs = require('node:fs')
const http = require('node:http')
const check = require('node:assert/strict')
const out=__dirname
process.chdir(out)
async function run(work) {
 const server=http.createServer((request,response)=>{
    const parts=request.url.split('?')[0].split('/').slice(2)
    if(!['site','input','output'].includes(parts[0])||parts.includes('..')){response.writeHead(404);response.end();return}
    if(parts.at(-1)==='')parts[parts.length-1]='index.html'
    const mime={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml'}
    fs.readFile(path.resolve('..',...parts),(error,data)=>{
       response.writeHead(error ? 404:200,{'Content-Type':(mime[parts.at(-1).split('.').at(-1)]||'text/plain')+'; charset=utf-8'})
       response.end(error?'':data)
    })
 })
 await new Promise(done=>server.listen(0,'127.0.0.1',done))
 let browser
 try {
    browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']})
    await work(browser,'http://127.0.0.1:'+server.address().port+'/nested/',check,fs)
 } catch (error) {console.error(error);process.exitCode=1}
 finally{await browser?.close(); server.close()}
}
module.exports=run
