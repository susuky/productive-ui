const fs=require('node:fs'), http=require('node:http'), path=require('node:path')
const {chromium}=require('playwright')
const launch={headless:true, executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']}
function start(){
  const s=http.createServer((req,res)=>{
    const file=new URL(req.url,'http://localhost/').pathname.split('/').at(-1)||'index.html'
    const asset=path.join('site',file)
    if(!fs.existsSync(asset)||!fs.statSync(asset).isFile()){res.writeHead(404);res.end();return}
    res.setHeader('Content-Type',({'html':'text/html','css':'text/css','js':'application/javascript'})[file.split('.').pop()]+';charset=utf-8')
    res.end(fs.readFileSync(asset))
  })
  return new Promise(resolve=>s.listen(0,'127.0.0.1',()=>resolve({url:'http://127.0.0.1:'+s.address().port+'/nested/path/recipe/',stop:()=>new Promise(done=>{s.close(done);s.closeAllConnections()})})))
}
async function run(fn) {
 let s=await start(),b
 try {
  b=await chromium.launch(launch)
  await fn(b,s.url)
 }catch(e){console.error(e);process.exitCode=1}
 finally{if(b)await b.close();await s.stop()}
}
module.exports={run,start,launch,chromium}
