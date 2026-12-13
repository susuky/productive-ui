const { chromium }=require('playwright'), fs=require('node:fs'), http=require('node:http'), path=require('node:path')
process.chdir(__dirname)
const data=path.resolve('../..'), originals=path.join(data,'original/samples')
const replaying=process.argv.includes('--replay') || fs.existsSync('first-judgments.json')
if(replaying) {
 const out=path.join(__dirname,'replay-'+new Date().toISOString().replace(/[:.]/g,'-'))
 fs.mkdirSync(out)
 process.chdir(out)
 console.log('Replay directory',out)
}
const products=JSON.parse(fs.readFileSync(path.join(data,'comparison.json'))).groups.find(x=>x.group===2).entries
const sizes=JSON.parse(fs.readFileSync(path.join(data,'review.json'))).viewports
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'}
const pause=ms=>new Promise(r=>setTimeout(r,ms))
const log=(s)=>fs.appendFileSync('events.ndjson',JSON.stringify({utc:new Date(),...s})+'\n')
const json=(p,x)=>fs.writeFileSync(p,JSON.stringify(x,null,2)+'\n')
const sessions=new Map()
let url,browser
async function open(alias,size,role='visual') {
 const [width,height]=size, phone=width<600
 const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:phone,hasTouch:phone,locale:'zh-TW',offline:false,acceptDownloads:true})
 await ctx.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
 const name=alias+'-'+width+'x'+height+'-'+role
 const s={alias,size,phone,ctx,name,role,errors:[],page:await ctx.newPage()}
 sessions.set(name,s)
 s.page.on('pageerror',e=>log({name,event:'error',message:e.message}))
 s.page.on('dialog',async d=>{log({name,event:'dialog',message:d.message()});await d.accept()})
 await s.page.goto(url+'/'+products.find(x=>x.alias===alias).entry)
 await settle(s)
 return s
}
async function settle(s){await s.page.evaluate(()=>document.fonts.ready);await s.page.waitForTimeout(230)}
async function snap(s,stage,photo=true){
 const {page,name}=s
 await settle(s)
 const base=name+'/'+stage
 fs.mkdirSync(name,{recursive:true})
 if(photo)await page.screenshot({path:base+'.png'})
 const text=await page.locator('body').innerText()
 const a11y=await page.locator('body').ariaSnapshot()
 fs.writeFileSync(base+'.txt',text+'\n')
 fs.writeFileSync(base+'.aria',a11y+'\n')
 log({name,stage})
 return base
}
async function each(test,fn) {
 const active=[...sessions.values()].filter(test)
 for(const s of active) try{await fn(s)}catch(e){log({name:s.name,stage:step,error:e.message});console.error(s.name,e.message); await snap(s,step+'-error').catch(()=>{})}
}
let step
async function main(){
 const server=http.createServer((req,res)=>{
 const file=path.resolve(data,'.'+decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname))
 if(!products.some(p=>file.startsWith(path.join(data,p.alias)+'/'))||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res)
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r));url='http://127.0.0.1:'+server.address().port
 browser=await chromium.launch({headless:true,args:['--disable-gpu']})
 try{
 const replay=replaying
 
 let expires=Date.now()+1800000
 for(let i=1;;i++){
 step=String(i).padStart(2,'0')
 const file=path.join(__dirname,'step-'+step+'.js')
 while(!fs.existsSync(file)){if(replay||Date.now()>expires)return;await pause(300)}
 const source=fs.readFileSync(file,'utf8')
 if(source.trim()==='STOP')return
 if(replay&&[5,8].includes(i))await pause(3200)
 console.log('start',step,new Date().toISOString())
 try {await eval('(async()=>{'+source+'\n})()')}catch(e){console.error('step',step,e)}
 console.log('end',step,new Date().toISOString())
 fs.writeFileSync('progress.txt',step+'\n')
 expires=Date.now()+1800000
 }
 }finally{await browser.close();server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
