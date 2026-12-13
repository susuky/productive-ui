const fs = require('fs'), path = require('path'), http=require('http'), {chromium}=require('playwright')
process.chdir(__dirname)
const root=path.resolve('../..'), spec=require('../../review.json'), order=require('../../comparison.json').groups[2].entries.map(x=>x.alias), dot=fs.readFileSync('../../original/exhibit.dot','utf8'), nd=spec.noteInputs.review_design, na=spec.noteInputs.review_access
function save(name,data){fs.mkdirSync(path.dirname(name),{recursive:true});fs.writeFileSync(name,typeof data==='string'?data:JSON.stringify(data,null,2)+'\n')}
const ext={html:'text/html;charset=utf-8',js:'application/javascript',css:'text/css',wasm:'application/wasm',json:'application/json',svg:'image/svg+xml',png:'image/png',woff2:'font/woff2'}
const server=http.createServer((req,res)=>{
 let file=decodeURIComponent(new URL(req.url,'http://127.0.0.1/').pathname).slice(1)
 if(file.endsWith('/'))file+='index.html'
 if((!order.includes(file.split('/')[0])&&!file.startsWith('original/product/')&&file!=='original/exhibit.dot')||file.includes('..')){res.writeHead(404);res.end();return}
 fs.readFile(path.join(root,file),(err,data)=>{if(err)res.writeHead(404);else res.setHeader('Content-Type',ext[file.split('.').at(-1)]||'application/octet-stream');res.end(data)})
})
let base,browser
async function run(fn){
 try{await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port+'/';browser=await chromium.launch({headless:true,args:['--disable-gpu','--disable-dev-shm-usage']});await fn()}
 catch(e){console.error(e);process.exitCode=1}
 finally{await browser?.close();server.closeAllConnections();server.close()}}
async function ctx(w,h){let m=w<700,c=await browser.newContext({viewport:{width:w,height:h},hasTouch:m,isMobile:m,deviceScaleFactor:1,acceptDownloads:true,locale:'en-US',permissions:['clipboard-read','clipboard-write']});await c.route('**/*',r=>r.request().url().startsWith(base)||r.request().url().startsWith('file:')?r.continue():r.abort());return c}
async function open(c,a){let p=await c.newPage();p.setDefaultTimeout(2600);await p.goto(base+a+'/index.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(850);return p}
const mobile=p=>p.viewportSize().width<700, by=(p,role,name)=>p.getByRole(role,{name,exact:typeof name==='string'}), txt=(p,t)=>p.getByText(t,{exact:typeof t==='string'}), snap=async(p,f)=>{await p.waitForTimeout(470);await p.screenshot({path:f+'.png'});save(f+'.txt',await p.locator('body').ariaSnapshot())}
async function act(p,l){if(mobile(p))await l.tap();else await l.click()}
module.exports={fs,path,root,spec,order,dot,nd,na,save,run,ctx,open,mobile,by,txt,snap,act,get browser(){return browser},get base(){return base}}
