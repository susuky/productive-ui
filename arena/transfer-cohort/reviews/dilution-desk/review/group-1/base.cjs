const {chromium}=require('playwright'), fs=require('node:fs'), path=require('node:path'), {pathToFileURL}=require('node:url')
const g=Number(path.basename(__dirname).split('-')[1])
const root=path.resolve(__dirname,'../..'), out=process.env.REPLAY_OUT?path.resolve(process.env.REPLAY_OUT):__dirname
const spec=JSON.parse(fs.readFileSync(path.join(root,'comparison.json')))
const aliases=spec.groups.find(x=>x.group==g).entries.map(x=>x.alias)
const save=(name,content)=>{const f=path.join(out,name);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,typeof content=='string'?content:JSON.stringify(content,null,2)+'\n')}
async function start(browser,id,[width,height]=[1440,900]){
 const c=await browser.newContext({viewport:{width,height},hasTouch:width<500,isMobile:width<500,deviceScaleFactor:1,offline:true,acceptDownloads:true})
 const p=await c.newPage()
 p.setDefaultTimeout(2300)
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 await p.goto(pathToFileURL(path.join(root,id,'index.html')).href)
 await p.waitForTimeout(120)
 return {p,c,errors}
}
async function main(run){const b=await chromium.launch({headless:true,args:['--disable-gpu']})
 try{for(const id of aliases.filter(x=>!process.argv[2]||process.argv.slice(2).includes(x))) await run(b,id)}finally{await b.close()}}
const aria=async p=>p.locator('body').ariaSnapshot()
async function form(p){return p.locator('input:visible,textarea:visible,button:visible,summary:visible,select:visible,[role=button]:visible,[contenteditable=true]:visible').evaluateAll(xs=>xs.map((x,n)=>{const b=x.getBoundingClientRect();return [n,x.tagName,x.type,x.getAttribute('aria-label')||x.innerText?.trim()||x.title||x.placeholder||x.labels?.[0]?.innerText,x.value,x.disabled,Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)]}))}
module.exports={g,root,out,spec,aliases,save,start,main,aria,form,fs,path}

