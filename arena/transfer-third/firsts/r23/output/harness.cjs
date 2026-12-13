const {chromium}=require('playwright')
const fs=require('node:fs'), http=require('node:http')
const {strict:assert}=require('node:assert')
const sample=JSON.parse(fs.readFileSync('input/samples/evening-shift.json','utf8'))
const key=sample.format
const read=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
async function receive(p, file='input/samples/evening-shift.json'){
  const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#open').click()])
  await fc.setFiles(file)
  await p.waitForFunction(()=>document.querySelector('#message').textContent.includes('已匯入'))
}
async function download(p,name){
 const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#export').click()])
 assert.equal(dl.suggestedFilename(),'room-ledger.json')
 let path='output/'+name+'.json'
 await dl.saveAs(path)
 return JSON.parse(fs.readFileSync(path,'utf8'))
}
async function run(fn,options={}) {
 let browser
 const server=http.createServer((req,res)=>{
   const path=new URL(req.url,'http://localhost').pathname.replace(/^\/hotel\/hall\//,'')
   const file=path.endsWith('/')?path+'index.html':path
   if(!/^(site|input|output)\/[\w.\/-]+$/.test(file)||!fs.existsSync(file)){res.writeHead(404);res.end();return}
   res.setHeader('Content-Type',({'js':'text/javascript',css:'text/css',json:'application/json',html:'text/html'})[file.split('.').at(-1)]+'; charset=utf-8')
   res.end(fs.readFileSync(file))
 })
 await new Promise(res=>server.listen(0,'127.0.0.1',res))
 try{
   browser=await chromium.launch({headless:true,args:['--disable-gpu'],...options})
   const root='http://127.0.0.1:'+server.address().port+'/hotel/hall/'
   const errors=[]
   async function page(width=320,height=568,route='site/',touch=width<=640){
     const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,locale:'zh-TW',acceptDownloads:true})
     const p=await context.newPage()
     p.setDefaultTimeout(5000)
     p.on('pageerror',e=>errors.push(e.toString()))
     await p.goto(root+route)
     return p
   }
   await fn({page,root,browser})
   assert.deepEqual(errors,[])
 }finally{await browser?.close();server.closeAllConnections();server.close()}
}
const shot=(p,name,fullPage=false)=>p.screenshot({path:'output/'+name+'.png',fullPage})
module.exports={run,read,receive,download,shot,sample,assert,fs,key}
