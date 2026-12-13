import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
const types={'.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.svg':'image/svg+xml'}
export async function session(callback){
  const server=createServer(async (req,res)=>{
    const filename=req.url.split('?')[0].replace(/^\/nested\//,'').replace(/\/$/,'/index.html')
    if(filename.includes('..')||! /^(site|input|output)\//.test(filename)){res.writeHead(404);res.end();return}
    try{const data=await readFile(filename);res.writeHead(200,{'Content-Type':types[extname(filename)]+'; charset=utf-8'});res.end(data)}
    catch{res.writeHead(404);res.end()}
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  let browser
  try{
    browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']})
    await callback(browser,'http://127.0.0.1:'+server.address().port+'/nested/')
  }finally{await browser?.close();server.closeAllConnections();server.close()}
}
