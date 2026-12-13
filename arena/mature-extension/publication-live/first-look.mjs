import {chromium} from 'playwright'
import fs from 'node:fs'
const b=await chromium.launch({args:['--disable-gpu']});
const dir=process.env.A+'/first-look'
fs.mkdirSync(dir,{recursive:true});
const out=[]
for(const [w,h] of [[1440,900],[390,640],[320,480]]){
const p=await b.newPage({viewport:{width:w,height:h},isMobile:w<480,hasTouch:w<480});
p.setDefaultTimeout(3000)
for(const [name,url] of [['arena',''],['study','mature-extension-study.html'],['task','task-editor-versions.html'],['condition','?view=conditions&task=editor-versions'],['run','?view=results&run=mature-u01'],...w===1440?['u01','u02','u03','u04'].map(a=>[a,'candidates/mature-'+a+'/index.html']):[]]){
let errs=[]; p.on('pageerror',error=>errs.push(error.message));
const res=await p.goto('http://127.0.0.1:19367/arena/'+url,{waitUntil:'load'}); await p.waitForTimeout(120);
const detail=await p.evaluate(()=>({url:location.href,title:document.title,pos:[innerWidth,document.documentElement.scrollWidth,innerHeight],text:document.body.innerText,buttons:[...document.querySelectorAll("a, button, input, select, [role=button], [title]")].filter(x=>x.getClientRects().length).map(x=>[x.tagName,x.id,x.getAttribute('aria-label'),x.title,x.innerText?.slice(0,45),x.href].filter(Boolean).join(' '))}))
out.push({w,name,errs,code:res.status(),...detail})
await p.screenshot({path:dir+'/'+name+'-'+w+'.png'})
console.log(w,name,detail.pos,errs,detail.title)
if(w===1440&&['u01','u02','u03','u04','run','condition'].includes(name))console.log(detail.buttons.filter(x=>!/https?:\/\/github/.test(x)).slice(-30).join('\n'))
}
await p.close()
}
fs.writeFileSync(dir+'/observations.json',JSON.stringify(out,null,2))
await b.close()
