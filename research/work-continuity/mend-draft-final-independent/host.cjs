const fs=require('node:fs'), path=require('node:path'), http=require('node:http'), {chromium}=require('playwright');
let dir=path.resolve(__dirname,'site')
const server=http.createServer((req,res)=>{
 let file=path.join(dir,decodeURIComponent(req.url.split('?')[0]).replace(/\/$/,'/index.html'))
 if(!file.startsWith(dir+'/')||!fs.existsSync(file)){console.error('Resource missing',req.url);res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.woff2':'font/woff2','.ttf':'font/ttf','.png':'image/png'})[path.extname(file)]||'application/octet-stream')
 fs.createReadStream(file).pipe(res)
})
module.exports=async function(test){
 let browser
 try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r)); const url='http://127.0.0.1:'+server.address().port+'/docs/apps/mend/';
 process.env.TMPDIR='/proc/'+process.pid+'/cwd/scratch'
 browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 console.log('Chrome',browser.version())
 await test(browser,url)
 }catch(e){console.error(e);process.exitCode=1}finally{await browser?.close();server.closeAllConnections();server.close()}
}
