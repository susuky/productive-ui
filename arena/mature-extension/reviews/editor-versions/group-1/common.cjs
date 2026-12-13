const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright')
const base=path.resolve(__dirname,'../..'), read=n=>fs.readFileSync(path.join(base,n),'utf8'),json=n=>JSON.parse(read(n)),out=__dirname
const data=json('review-data.json'),fixture=json('review-fixture.json'),sizes=json('review.json').viewports,order=['X06','X11','X08','X03']
const write=(f,s)=>{let p=path.join(out,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,typeof s==='string'?s:JSON.stringify(s,null,2)+'\n')}, wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function run(work){
 const srv=http.createServer((req,res)=>{
 let n=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1)
 let f=path.join(base,n)
 if(![...order,'original/app'].some(k=>f.startsWith(base+'/'+k+'/'))||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',({'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf'})[path.extname(n)]||'application/octet-stream')
 fs.createReadStream(f).pipe(res)
 })
 await new Promise(r=>srv.listen(0,'127.0.0.1',r))
 const root='http://127.0.0.1:'+srv.address().port+'/'
 let browser
 try{
 browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
 async function fresh(alias,index=0,prefix='probe',url=root+alias+'/index.html'){
 let [width,height]=sizes[index],touch=index!==0,dir=prefix+'/'+alias+'/'+width+'x'+height,events=[],ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1,acceptDownloads:true,locale:'en-US',timezoneId:'UTC'})
 await ctx.route('**/*',r=>r.request().url().startsWith(root)||r.request().url().startsWith('blob:')?r.continue():r.abort())
 let p=await ctx.newPage(),log=(action,d={})=>{events.push({t:new Date().toISOString(),action,...d});write(dir+'/events.json',events)}
 let api={p,ctx,alias,index,touch,dir,log,width,height,events,accept:true}
 p.setDefaultTimeout(1700)
 p.on('dialog',async d=>{log('dialog',{type:d.type(),message:d.message(),accept:api.accept});await (api.accept?d.accept():d.dismiss()).catch(()=>{})})
 p.on('pageerror',e=>log('pageerror',{message:e.message}))
 api.aria=()=>p.locator('body').ariaSnapshot()
 api.snap=async (s,delay=240)=>{await p.evaluate(()=>document.fonts.ready);await wait(delay);let f=dir+'/'+s+'.png';await p.screenshot({path:path.join(out,f)});log('screen',{f,title:await p.title(),view:await p.evaluate(()=>[innerWidth,innerHeight,scrollX,scrollY]),aria:await api.aria()});return f}
 api.loc=(r,n)=>p.getByRole(r,{name:n,exact:typeof n==='string'})
 api.act=async(l,mode)=>{let b=await l.boundingBox();if(!b)throw Error('no visible '+String(l));log('act',{l:String(l),b,mode:mode||(touch?'tap':'click')});if(mode==='key') await l.press('Enter');else if(touch) await l.tap();else await l.click();await wait(95)}
 await p.goto(url,{waitUntil:'load',timeout:16000});await p.evaluate(()=>document.fonts.ready);await wait(160)
 log('fresh',{alias,width,height,touch,engine:browser.version()})
 return api
 }
 await work(fresh)
 }finally{if(browser)await browser.close();srv.close()}
}
module.exports={fs,path,base,read,json,out,data,fixture,sizes,order,write,wait,run}
