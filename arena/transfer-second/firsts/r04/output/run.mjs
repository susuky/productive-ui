import {chromium} from 'playwright'
import http from 'node:http'
import {readFile} from 'node:fs/promises'
export async function run(fn) {
const server=http.createServer(async (req,res)=>{
const [,path]=req.url.match(/^\/desk\/(.*)$/)||[];
if(!path || !/^(?:input|site)\/[\w.]*$/.test(path)){res.writeHead(404);res.end();return}
const file=path.endsWith('/')?path+'index.html':path;
res.setHeader('Content-Type',({'js':'text/javascript','css':'text/css','html':'text/html','json':'application/json'})[file.split('.').at(-1)]+'; charset=utf-8')
try {res.end(await readFile(file))} catch {res.writeHead(404);res.end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser
try{
browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--disable-gpu','--no-sandbox']});
await fn(browser,'http://127.0.0.1:'+server.address().port+'/desk/')
}finally{await browser?.close();server.closeAllConnections();server.close()}
}
