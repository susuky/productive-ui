import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
export const sizes = [[1440,900],[390,640],[320,480]]
export async function test(root,run){
 const server=createServer(async(req,res)=>{
  const path = req.url.split('?')[0].slice('/studio/'.length)||'index.html'
  try {
   if(!/^[a-zA-Z0-9._-]+$/.test(path))throw Error()
   const body = await readFile(root+'/'+path)
   res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json'})[extname(path)]||'text/plain')
   res.end(body)
  }catch{res.writeHead(404);res.end()}
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base='http://127.0.0.1:'+server.address().port
 const browser=await chromium.launch({args:['--disable-gpu']})
 try{
  async function open([width,height],init){
   const context=await browser.newContext({viewport:{width,height},locale:'en-US',isMobile:width<700,hasTouch:width<700,deviceScaleFactor:1})
   await context.route('**/*',route=>new URL(route.request().url()).origin===base ? route.continue(): route.abort())
   const p=await context.newPage()
   p.on('pageerror',err=>console.error('Page error',err))
   p.setDefaultTimeout(4000)
   if(init)await init(p)
   await p.goto(base+'/studio/')
   await p.waitForSelector('#paper [data-id]')
   return p
  }
  await run(open)
 }finally{await browser.close();server.close()}
}
