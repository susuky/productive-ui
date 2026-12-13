const fs=require('fs'),http=require('http'),{chromium}=require('playwright')
module.exports=async callback=>{
 const server=http.createServer((req,res)=>{
  const file=req.url.split('?')[0].split('/').at(-1)||'index.html'
  if(!/^[\w.-]+\.(js|html|css)$/.test(file)||!fs.existsSync('site/'+file)){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',({'js':'text/javascript','html':'text/html','css':'text/css'}[file.split('.').at(-1)])+';charset=utf-8')
  res.end(fs.readFileSync('site/'+file))
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 let browser
 try {
  browser=await chromium.launch({headless:true,args:['--disable-gpu']})
  const url='http://127.0.0.1:'+server.address().port+'/offline/site/'
  await callback(browser,url)
 }finally{await browser?.close();server.closeAllConnections();server.close()}
}
