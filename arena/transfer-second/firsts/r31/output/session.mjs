import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
export async function session(test) {
  const root = new URL('../',import.meta.url)
  const server = createServer(async (req,res)=>{
    try {
      let path = req.url.replace(/^\/tools\/paperform\//,'') || 'index.html'
      if(!/^[a-z0-9.\-]+$/.test(path)) throw Error()
      const data=await readFile(new URL('site/'+path,root))
      res.writeHead(200,{'Content-Type':{html:'text/html',css:'text/css',js:'text/javascript',json:'application/json'}[path.split('.').at(-1)]+';charset=utf-8'})
      res.end(data)
    }catch{res.writeHead(404); res.end()}
  })
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  let browser
  try {
    browser=await chromium.launch({headless:true,args:['--disable-gpu']})
    const url='http://127.0.0.1:'+server.address().port+'/tools/paperform/'
    await test(browser,url)
  }finally{await browser?.close();server.closeAllConnections();server.close()}
}
