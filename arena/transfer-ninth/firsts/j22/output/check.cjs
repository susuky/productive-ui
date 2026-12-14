const fs=require('node:fs'),http=require('node:http'),{chromium}=require('playwright'),assert=require('node:assert/strict')
const root='site',prefix='/desk/plans/'
const server=http.createServer((req,res)=>{
 const file=root+'/'+(req.url.slice(prefix.length)||'index.html')
 if(!req.url.startsWith(prefix)||req.url.includes('..')||!fs.existsSync(file))return res.writeHead(404).end()
 res.setHeader('content-type',({html:'text/html',js:'text/javascript',json:'application/json',css:'text/css',svg:'image/svg+xml',csv:'text/csv'})[file.split('.').pop()]+';charset=utf-8')
 res.end(fs.readFileSync(file))
})
const mode=process.argv[2]||'first'
async function run(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const url='http://127.0.0.1:'+server.address().port+prefix
 const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']})
 console.log(process.version,require('playwright/package.json').version,browser.version(),url)
 try{
 for(const [width,height] of [[1440,900],[390,640],[320,480]]){
 const mob=width<500,ctx=await browser.newContext({viewport:{width,height},isMobile:mob,hasTouch:mob,deviceScaleFactor:1,locale:'en-US',serviceWorkers:'block'})
 let errors=[]
 const page=await ctx.newPage()
 page.setDefaultTimeout(3500)
 await page.route('**/*',r=>{if(r.request().url().startsWith(url))return r.continue();errors.push('outside '+r.request().url());return r.abort()})
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
 const loc=s=>page.locator(s),go=async s=>mob?loc(s).tap():loc(s).press('Enter')
 const shot=async name=>page.screenshot({path:'output/'+name+'-'+width+'.png'})
 const viewport=async()=>page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth])
 try{
 await page.goto(url)
 await loc('#yarn-0').waitFor()
 console.log('Viewport',await viewport(),'summary',await loc('.numbers').innerText())
 if(mode==='first'){
 await shot(mode)
 if(mob){await go('[data-tab=stock]');await shot('first-stock')}
 }
 if(mode==='flows'||mode==='extra')await require('./'+mode+'.cjs')({go,loc,shot,page,width,mob,viewport,assert,fs})
 assert.deepEqual(errors,[])
 }catch(e){console.log('ERROR',width,e.stack);await shot(mode+'-error-'+Date.now());process.exitCode=1}
 finally{await ctx.close()}
 }
 }finally{await browser.close()}
}
run().catch(e=>{console.log(e);process.exitCode=1}).finally(()=>server.close())
