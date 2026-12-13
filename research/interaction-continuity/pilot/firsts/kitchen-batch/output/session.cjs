const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),http=require("http"),assert=require('node:assert/strict')
const recipes=fs.readdirSync('input/samples').map(n=>path.resolve('input/samples/'+n))
const snap=(p,n)=>p.screenshot({path:'output/'+n+'.png'})
async function download(p,action,name){
 const event=p.waitForEvent('download')
 await action()
 const file=await event
 await file.saveAs('output/'+name)
 return fs.readFileSync('output/'+name,'utf8')
}
async function run(test){
 const root='/cook/any/folder/'
 const svc=http.createServer((req,res)=>{
  const name=req.url.split('?')[0].slice(root.length)||'index.html'
  if(!req.url.startsWith(root)||!/^[\w.]+$/.test(name)||!fs.existsSync('site/'+name)){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':({'js':'text/javascript','svg':'image/svg+xml','html':'text/html','css':'text/css'})[name.split('.').pop()]+';charset=UTF-8'})
  res.end(fs.readFileSync('site/'+name))
 })
 await new Promise(r=>svc.listen(0,'127.0.0.1',r))
 const url='http://127.0.0.1:'+svc.address().port+root
 const b=await chromium.launch({args:['--disable-gpu']})
 let errors=[]
 async function page(width=1296,height=856,touch=false){
  const c=await b.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch}); const p=await c.newPage()
  p.on('pageerror',e=>{console.log('ERROR',e);errors.push(e.message)})
  p.setDefaultTimeout(6000)
  await p.goto(url+'index.html')
  await p.evaluate(async()=>{await navigator.serviceWorker.ready;await document.fonts.ready})
  return p
 }
 try{await test({b,page,url});assert.deepEqual(errors,[])}finally{await b.close();svc.closeAllConnections();svc.close()}
}
module.exports={recipes,run,download,snap,assert,fs,path}
