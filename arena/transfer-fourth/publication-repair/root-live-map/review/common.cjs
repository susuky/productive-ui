const fs = require('node:fs'), path=require('node:path'), {chromium}=require('playwright');
const out=(n)=>path.resolve(__dirname,n), save=(n,b)=>{fs.mkdirSync(path.dirname(out(n)),{recursive:true});fs.writeFileSync(out(n),typeof b==='string'||Buffer.isBuffer(b)?b:JSON.stringify(b,null,2))}, load=n=>JSON.parse(fs.readFileSync(out(n)));
const url='https://susuky.github.io/productive-ui/arena/', study=url+'transfer-fourth-study.html';
const start=()=>chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
const opts=w=>({viewport:{width:w,height:w===320?680:w===390?844:930},isMobile:w<=390,hasTouch:w<=390,acceptDownloads:true});
const shot=(p,n,fullPage=false)=>p.screenshot({path:out(n+'.png'),fullPage});
const pause=t=>new Promise(r=>setTimeout(r,t));
async function snapshot(p){return p.evaluate(()=>({url:location.href,width:innerWidth,content:document.body.scrollWidth,text:document.body.innerText,controls:Array.from(document.querySelectorAll('a,button,input,select,textarea,summary,[role="button"]')).filter(n=>n.getClientRects().length).map(n=>[n.tagName,n.textContent.trim().slice(0,80),n.href||n.getAttribute('aria-label')||n.title||n.placeholder||'',n.id])}))}
module.exports={fs,path,out,save,load,url,study,start,opts,shot,pause,snapshot};
const root=path.resolve(__dirname,'..'), sample=path.join(root,'before/map-rounds/original/samples/round.json'), canonical=JSON.parse(fs.readFileSync(sample));
async function run(fn) {
 const b=await start();
 try { await fn(b,'https://susuky.github.io/productive-ui/'); }
 finally { await b.close(); }
}
Object.assign(module.exports,{root,sample,canonical,run});
