const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path')
module.exports=async fn=>{
const site=path.resolve('site')
const server=http.createServer((req,res)=>{
const file=req.url.replace('/nested/example/','')||'index.html'
if(!/^[a-z.]+$/.test(file))return res.writeHead(404).end()
res.setHeader('Content-Type',({css:'text/css',js:'application/javascript',svg:'image/svg+xml',html:'text/html'})[file.split('.').pop()]+';charset=UTF-8')
try{res.end(fs.readFileSync(path.join(site,file)))}catch{res.writeHead(404).end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const b=await chromium.launch()
try{
const url='http://127.0.0.1:'+server.address().port+'/nested/example/'
const errors=[]
async function page(width=1440,height=900){
 const context=await b.newContext({viewport:{width,height},acceptDownloads:true});const p=await context.newPage()
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort())
 await p.goto(url);await p.waitForTimeout(150)
 return p
}
await fn({b,page,url,errors})
if(errors.length)throw Error(JSON.stringify(errors))
}finally{await b.close();server.close()}
}
