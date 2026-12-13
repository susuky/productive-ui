const fs=require('fs'), path=require('path'), {chromium}=require('playwright'),http=require('http')
const products=['Q21','Q25','Q02','Q01'], sizes=[[1440,900],[390,844],[320,568],[390,640],[320,480]]
const root=path.resolve('../../..'), save=(name,data)=>fs.writeFileSync(name,typeof data==='string'?data:JSON.stringify(data,null,2)+'\n')
const server=http.createServer((req,res)=>{
  const u=decodeURI(new URL(req.url,'http://127.0.0.1/').pathname), file=path.resolve(root,'.'+u)
  if(!products.some(a=>file.startsWith(root+'/'+a+'/')))return res.writeHead(404).end()
  fs.readFile(file,(err,data)=>{
    if(err)return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':({'.json':'application/json','.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'})[path.extname(file)]||'application/octet-stream'}).end(data)
  })
})
const launch=()=>chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--disable-gpu','--no-sandbox']})
async function run(fn){await new Promise(r=>server.listen(0,'127.0.0.1',r));let b
try{b=await launch(); await fn(b)}finally{if(b)await b.close();server.close()}}
async function open(b,a,[w,h]){
 let mobile=w<500,c=await b.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'en-US',timezoneId:'UTC',acceptDownloads:true})
 let url='http://127.0.0.1:'+server.address().port+'/'+a+'/index.html', p=await c.newPage();p.setDefaultTimeout(2600);await p.goto(url);await settle(p);return {p,c,url,mobile}}
async function settle(p){await p.evaluate(()=>document.fonts.ready.then(()=>{}));await p.waitForTimeout(350)}
async function snap(p,name){await settle(p);await p.screenshot({path:name+'.png'});save(name+'.txt',await p.locator('body').ariaSnapshot())}
module.exports={fs,path,products,sizes,save,run,open,settle,snap,launch}
