const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const base={'js':'text/javascript','css':'text/css','html':'text/html','svg':'image/svg+xml','png':'image/png','json':'application/json'}
async function run(root, test){
  const server=http.createServer((req,res)=>{
    const prefix='/venue/test/';
    let f=new URL(req.url,'http://127.0.0.1').pathname;
    if(!f.startsWith(prefix)){res.writeHead(404);res.end();return}
    f=f.slice(prefix.length)||'index.html';
    fs.readFile(path.join(root,f),(err,bytes)=>{
      res.writeHead(err?404:200,{'Content-Type':base[f.split('.').pop()]||'text/plain'});
      res.end(err?'':bytes)
    })
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  let browser;
  try{
    browser=await chromium.launch({headless:true,args:['--disable-gpu','--no-sandbox']})
    const url='http://127.0.0.1:'+server.address().port+'/venue/test/'
    await test(browser,url)
  }finally{
    if(browser)await browser.close()
    await new Promise(resolve=>server.close(resolve))
  }
}
module.exports=run;
