const fs=require('fs'),path=require('path'),http=require('http'),pw=require('playwright'),rl=require('readline'),util=require('util')
const dir=__dirname, base=path.resolve(dir,'../..'), file=(s)=>path.resolve(dir,s), dirfor=(s)=>fs.mkdirSync(path.dirname(file(s)),{recursive:true}), put=(s,x)=>{dirfor(s);fs.writeFileSync(file(s),typeof x==='string'?x:JSON.stringify(x,null,2)+'\n')}, read=s=>fs.readFileSync(file(s),'utf8'), config=JSON.parse(read('../../review.json')), sizes=config.viewports, dot=read('../../original/exhibit.dot'),notes=config.noteInputs, qs=['Q11','Q28','Q26','Q31']
const serve=http.createServer((req,res)=>{
 let u=decodeURIComponent(new URL(req.url,'http://localhost').pathname),f=path.resolve(base,'.'+u)
 if(!qs.some(q=>f.startsWith(base+'/'+q+'/')) && !f.startsWith(dir+'/') && !f.startsWith(base+'/original/product/'))return res.writeHead(403).end()
 if(u.endsWith('/')) f+='/index.html'
 if(!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end()
 res.setHeader('Content-Type',({'.html':'text/html;charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.js':'text/javascript','.css':'text/css','.png':'image/png','.wasm':'application/wasm','.woff':'font/woff','.woff2':'font/woff2'})[path.extname(f)]||'application/octet-stream'); fs.createReadStream(f).pipe(res)
})
const delay=t=>new Promise(r=>setTimeout(r,t)), log=(...a)=>{console.log(...a);fs.appendFileSync(file('transcript.log'),a.map(v=>typeof v==='string'?v:util.inspect(v,{depth:6})).join(' ')+'\n')}, now=()=>new Date().toISOString()
let browser,url,ctx,p,q,w,h,x,all={},stage='',responses={},last
async function create(alias,size=sizes[0],code=alias){
 const [width,height]=size, mobile=width<1000
 const c=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,acceptDownloads:true,locale:'en-US'})
 const page=await c.newPage()
 page.setDefaultTimeout(2600)
 page.on('pageerror',e=>fs.appendFileSync(file('browser.log'),now()+' '+code+' '+e.message+'\n'))
 page.on('dialog',async d=>{log(alias,d.type(),d.message().slice(0,180));await d.accept()})
 const st={p:page,ctx:c,q:alias,w:width,h:height,mobile,code};all[code]=st
 await page.goto(url+'/'+alias+'/');await stable(page,650);return st
}
const stable=async (page,t=400)=>{await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(t)}
const show=async(page=p)=>log((await page.locator('body').ariaSnapshot()).slice(0,4600))
const snap=async(s,page=p,t=400)=>{await stable(page,t);dirfor(s+'.png');await page.screenshot({path:file(s+'.png')})}
const use=(code)=>{x=all[code];({p,ctx,q,w,h}=x)}
const focus=async(alias,size=sizes[0],code=alias)=>{await create(alias,size,code);use(code)}
async function main(){
 await new Promise(r=>serve.listen(0,'127.0.0.1',r));url='http://127.0.0.1:'+serve.address().port
 browser=await pw.chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']})
 log('ready',now())
 const execute=async source=>{log('BEGIN',now(),source.slice(0,100));try{await eval('(async()=>{'+source+'})()')}catch(e){log('ERR',e.stack||e)}log('END',now())}
 if(process.argv.length>2){for(let script of process.argv.slice(2))await execute(read(script))}else{
 for await(const line of rl.createInterface({input:process.stdin,terminal:false})){if(line==='end')break;await execute(line)}
 }
 await browser.close();serve.close()
}
main().catch(e=>{console.error(e);process.exit(1)})
