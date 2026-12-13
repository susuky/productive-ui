const {chromium}=require('playwright')
const fs=require('node:fs'), path=require('node:path'), http=require('node:http')
const assert=require('node:assert/strict')
module.exports = async function run(test, name) {
const prefix='/offline/sub/書車/'
const urlPrefix=encodeURI(prefix)
const server=http.createServer((req,res)=>{
  const url=decodeURI(req.url.split('?')[0])
  if(!url.startsWith(prefix)||url.includes('..')) {res.writeHead(404).end();return}
  const target=path.resolve('site',url.slice(prefix.length)||'index.html')
  const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml'}
  fs.readFile(target,(error,content)=>{ if(error) res.writeHead(404).end()
   else res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'application/octet-stream'}).end(content) })
})
await new Promise(done=>server.listen(0,'127.0.0.1',done))
const origin='http://127.0.0.1:'+server.address().port
const url=origin+urlPrefix+'index.html'
const dir='output/'+name
fs.mkdirSync(dir,{recursive:true})
let b
const errors=[]
let last
try{
 b=await chromium.launch({args:['--disable-gpu'],headless:true})
 const create=async(width,height,isMobile=false)=>{
  const p=last=await b.newPage({viewport:{width,height},isMobile,hasTouch:isMobile,acceptDownloads:true})
  p.setDefaultTimeout(3600)
  p.on('pageerror',err=>{errors.push(String(err));console.log('PAGE ERROR',err.message)})
  await p.route('**/*',route=>{if(!route.request().url().startsWith(origin)) {errors.push(route.request().url());return route.abort()}return route.continue()})
  await p.goto(url)
  return p
 }
 const shot=async(p,n)=>{await p.screenshot({path:dir+'/'+n+'.png'})}
 const info=p=>p.evaluate(()=>({field:document.getElementById('field').textContent,value:document.getElementById('value').textContent,path:document.getElementById('path').textContent,note:document.getElementById('note').value,count:document.getElementById('count').textContent,context:document.getElementById('context').innerText,selected:document.querySelector('tr[data-current]')?.innerText,body:[document.documentElement.clientWidth,document.documentElement.scrollWidth],editor:document.querySelector('#editor').offsetHeight}))
 const download=async (p,button,label)=>{
   const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#'+button).click()])
   const fn=dir+'/'+label+'-'+d.suggestedFilename();await d.saveAs(fn)
   const contents=JSON.parse(fs.readFileSync(fn,'utf8'))
   console.log('DOWNLOAD',fn)
   return {fn,contents}
 }
 await test({create,shot,info,dir,download,errors,assert})
 assert.deepEqual(errors,[])
 console.log('PASS',name)
} catch(error) {if(last&&!last.isClosed())await last.screenshot({path:dir+'/failure.png'});console.error(error);process.exitCode=1}
finally { if(b) await b.close();await new Promise(done=>server.close(done)); console.log('browser/server stopped') }
}

