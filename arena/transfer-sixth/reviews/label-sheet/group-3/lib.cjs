const fs=require('node:fs'), path=require('node:path'),{chromium}=require('playwright')
const ROOT=path.resolve(__dirname,'../..'), names=['Y17','Y21','Y11','Y33'], dims=[[1440,900],[390,640],[320,480]]
const save=(file,data)=>fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n')
const utc=()=>new Date().toISOString()
const origin='http://review.test'
async function main(name,cb) {
 const browser=await chromium.launch({args:['--disable-gpu']})
 try {
 for(const alias of names) for(const [width,height] of dims) {
  if(process.env.ONLY && !process.env.ONLY.includes(alias+'-'+width)) continue
  const mobile=width!==1440, dir=path.join(__dirname,name,alias+'-'+width)
  fs.mkdirSync(dir,{recursive:true})
  const rec={alias,width,height,created:utc(),browser:browser.version(),actions:[],downloads:[],errors:[],network:[],states:[]}
  let p,context,site=path.join(ROOT,alias)
  const q=s=>typeof s==='string'?p.locator(s):s
  const act=a=>{rec.actions.push(a)}
  const setSite=s=>{site=s;act({site:path.relative(ROOT,s)})}
  async function open() {
   if(context)await context.close()
   context=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,locale:'en-US',serviceWorkers:'block',acceptDownloads:true})
   await context.route('**/*',async r=>{
    const u=new URL(r.request().url()), file=u.pathname==='/'?'index.html':decodeURIComponent(u.pathname.slice(1))
    if(u.origin!==origin||!file.match(/^[\w.-]+\.(css|html|js|json|svg|ico|png|woff2)$/)) {rec.network.push(['blocked',u.href]);return r.abort()}
    const target=path.join(site,file)
    if(!fs.existsSync(target)){rec.network.push(['missing',file]);return r.fulfill({status:404,body:''})}
    await r.fulfill({path:target})
   })
   p=await context.newPage()
   p.setDefaultTimeout(1800)
   p.on('pageerror',e=>rec.errors.push(String(e)))
   p.on('console',m=>{if(m.type()==='error')rec.errors.push(m.text())})
   p.on('dialog',async d=>{act(['confirm',d.message()]);await d.accept()})
   act(['new context',width,height,path.basename(site)])
   await p.goto(origin+'/');await p.locator('#pages button').first().waitFor()
   await p.waitForTimeout(100)
  }
  async function press(key){act(['key',key]);await p.keyboard.press(key)}
  async function hit(s) {
   const loc=q(s)
   act([mobile?'tap':'click',String(s)])
   if(mobile) await loc.tap()
   else await loc.click()
  }
  async function inspect(label,photo=false) {
   await p.waitForTimeout(60)
   const data=await p.evaluate(()=>{
    const el=s=>document.querySelector(s),val=s=>el(s)?.innerText?.trim(),visible=s=>el(s)&&!!el(s).getClientRects().length
    const rect=s=>el(s)?.getBoundingClientRect().toJSON()
    const geometry=Object.fromEntries([...document.querySelectorAll('#edit input')].map(n=>[n.name,n.value]))
    return {innerWidth,innerHeight,dpr:devicePixelRatio,visualViewport:{width:visualViewport.width,height:visualViewport.height,scale:visualViewport.scale},scroll:[scrollX,scrollY],page:val('#pages [aria-pressed=true]'),selected:val('#list [aria-pressed=true]'),number:val('#number'),geometry,warning:visible('#warning')?val('#warning'):null,gap:visible('#gap')?val('#gap'):null,status:val('#status'),toast:visible('#toast')?val('#toast'):null,undoDisabled:el('#undo')?.disabled,redoDisabled:el('#redo')?.disabled,focus:document.activeElement.name||document.activeElement.id||document.activeElement.tagName,paper:rect('#paper'),list:[...document.querySelectorAll('#list button')].map(t=>[t.textContent.trim(),t.getAttribute('aria-label'),t.title,t.getAttribute('aria-pressed')]),art:[...document.querySelectorAll('main [data-id]')].map(t=>[t.dataset.id,t.getAttribute('transform'),t.getBoundingClientRect().toJSON()])}
   })
   const state={label,action:rec.actions.length,...data}
   rec.states.push(state)
   if(photo)await p.screenshot({path:path.join(dir,label+'.png')})
   return state
  }
  async function menu(s){if(!await q(s).isVisible())await hit('summary')}
  async function upload(file) {
   await menu('#import')
   let [dialog]=await Promise.all([p.waitForEvent('filechooser'),hit('#import')])
   act(['file',path.relative(ROOT,file)])
   await dialog.setFiles(file);await p.waitForTimeout(140)
  }
  async function download(id,filename) {
   await menu(id)
   let [f]=await Promise.all([p.waitForEvent('download'),hit(id)])
   await f.saveAs(path.join(dir,filename))
   rec.downloads.push({filename,suggested:f.suggestedFilename(),action:rec.actions.length})
   return path.join(dir,filename)
  }
  async function choose(pattern) {
   if(mobile)await hit(({Y11:'#show-list',Y33:'#selected'})[alias]||'#choose')
   const row=q('#list button').filter({hasText:pattern})
   await hit(row)
  }
  async function page(text){await hit(q('#pages button').filter({hasText:text}))}
  async function edit(field,value,commit=true) {
   const loc=q('input[name="'+field+'"]')
   await hit(loc);act(['input',field,value]);await loc.fill(String(value))
   if(commit) {
    if(mobile)await hit('input[name="'+(field==='y'?'x':'y')+'"]')
    else await press('Tab')
   }
  }
  const tools={q,open,press,hit,inspect,upload,download,choose,page,edit,act,rec,dir,alias,mobile,width,height,setSite,menu,get p(){return p},get context(){return context}}
  try {
    await cb(tools)
    console.log(alias,width,'done',rec.states.length,rec.downloads.length,rec.errors)
  } catch(e) {
    rec.failure=e.stack
    console.log(alias,width,'error',e.message.slice(0,460))
    if(p)await inspect('failure',true).catch(()=>{})
  } finally {
    rec.end=utc();save(path.join(dir,'trace.json'),rec)
    if(context)await context.close()
  }
 }
 } finally {await browser.close()}
}
module.exports={main,ROOT,save,path,fs,names,dims}
