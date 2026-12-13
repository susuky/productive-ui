const {createServer}=require('http'),fs=require('fs'),path=require('path')
const {launch,device}=require('./browser.cjs')
const prefix='/pool/meet/'
const types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.ttf':'font/ttf','.svg':'image/svg+xml'}
async function run(test){
const server=createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost')
 if(!url.pathname.startsWith(prefix))return res.writeHead(404).end()
 const file='site/'+(url.pathname.slice(prefix.length)||'index.html')
 fs.readFile(file,(e,buf)=>e?res.writeHead(404).end():res.writeHead(200,{'Content-Type':types[path.extname(file)]||'text/plain'}).end(buf))
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
let b
const origin='http://127.0.0.1:'+server.address().port
try{
 b=await launch()
 async function open(width,height){
 const c=await b.newContext(device(width,height))
 await c.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort())
 const p=await c.newPage()
 p.err=[]
 p.on('pageerror',e=>{p.err.push(e);console.log('error',e.message)})
 p.on('console',m=>{if(m.type()==='error')console.log('console',m.text())})
 p.setDefaultTimeout(3000)
 await p.goto(origin+prefix)
 await p.waitForSelector('.lane')
 await p.evaluate(()=>document.fonts.ready)
 return p
 }
 await test(open,b)
}finally{if(b)await b.close();server.closeAllConnections();server.close()}
}
module.exports={run}
