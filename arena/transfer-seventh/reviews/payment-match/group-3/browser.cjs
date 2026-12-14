const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const {chromium}=require('playwright')
const products=['W17','W06','W36','W15'], widths={1440:900,390:640,320:480}
const root=path.resolve(process.argv[2]||path.join(__dirname,'../..'))
const controls={
 W17:['#menu','#json','#csv','#open','#confirmOpen','#undo','#submit'],
 W06:['#files','#download','#csv','#open','#confirm','#undo','#allocate'],
 W36:['#files','#save','#export','#import','#confirm','#undoLast','#allocate'],
 W15:['#files','#saveJSON','#saveCSV','#openJSON','#replace','#undo','#allocate']
}
function json(name,value){fs.writeFileSync(name,JSON.stringify(value,null,2)+'\n')}
async function launch(run){
 const server=http.createServer((req,res)=>{
  const file=new URL(req.url,'http://localhost').pathname.slice(1)
  if(!/^W(17|06|36|15)\/[-_.a-zA-Z0-9]+$/.test(file)){res.writeHead(req.url==='/favicon.ico'?204:404);return res.end()}
  const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.ttf':'font/ttf'}[path.extname(file)]
  fs.readFile(path.join(root,file),(err,data)=>{res.writeHead(err?404:200,{'Content-Type':(type||'application/octet-stream')+'; charset=utf-8'});res.end(data)})
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const origin='http://127.0.0.1:'+server.address().port
 let browser
 try{
  browser=await chromium.launch({headless:true})
  console.log('Chromium',browser.version(),origin)
  await run({browser,origin})
 }finally{if(browser)await browser.close();server.close()}
}
class Case{
 constructor(test,alias,width,folder){
  this.alias=alias;this.width=width;this.mobile=width!==1440;this.test=test
  this.dir=path.join(__dirname,folder,alias,String(width));fs.mkdirSync(this.dir,{recursive:true})
  this.log={alias,browser:test.browser.version(),configured:{viewport:{width,height:widths[width]},locale:'en-US',deviceScaleFactor:1,serviceWorkers:'block',isMobile:this.mobile,hasTouch:this.mobile,acceptDownloads:true},events:[],actions:[],observations:{},downloads:[],browserErrors:[],offOrigin:[],start:new Date().toISOString()}
  const [menu,down,csv,open,confirm,undo,submit]=controls[alias];Object.assign(this,{menu,down,csv,open,confirm,undo,submit})
 }
 async fresh(label,sameContext=false){
  if(sameContext){await this.p.close();this.label=label;this.log.actions.push({context:label,step:'close tab + reopen same context'})}else{
  if(this.ctx)await this.ctx.close()
  this.label=label
  this.ctx=await this.test.browser.newContext(this.log.configured)
  await this.ctx.route('**/*',route=>{const u=route.request().url();if(new URL(u).origin===this.test.origin)return route.continue();this.log.offOrigin.push(u);return route.abort()})
  }
  const p=this.p=await this.ctx.newPage()
  p.setDefaultTimeout(2900)
  p.on('pageerror',e=>this.log.browserErrors.push({label,error:String(e)}))
  p.on('console',m=>{if(m.type()==='error')this.log.browserErrors.push({label,error:m.text()});if(m.text().startsWith('review-input '))this.log.events.push({label,...JSON.parse(m.text().slice(13))})})
  await p.addInitScript(()=>{
   for(const type of ['pointerdown','pointerup','pointercancel','touchstart','touchmove','touchend','touchcancel','keydown','click','input','change']){
    document.addEventListener(type,e=>{
     const b=e.target.closest('button,input,select')||e.target
     const pt=e.changedTouches?.[0]||e
     console.debug('review-input '+JSON.stringify({t:Date.now(),event:e.type,pointer:e.pointerType,x:pt.clientX,y:pt.clientY,scroll:[scrollX,scrollY],key:e.key,id:b.id,role:b.tagName,target:(b.innerText||b.getAttribute('aria-label')||'').slice(0,90),value:b.tagName==='INPUT'&&b.type!=='file'?b.value:undefined,trust:e.isTrusted}))
    },true)
   }
  })
  await p.goto(this.test.origin+'/'+this.alias+'/index.html')
  await p.waitForSelector('#receipts .record,#receipts .row')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  this.log.actions.push({context:label,step:sameContext?'new tab':'newContext',viewport:await this.viewport()})
 }
 viewport(){return this.p.evaluate(()=>({innerWidth,innerHeight,visualWidth:visualViewport.width,visualHeight:visualViewport.height,scale:visualViewport.scale,dpr:devicePixelRatio,scrollX,scrollY,bodyWidth:document.documentElement.scrollWidth,active:document.activeElement?.id||document.activeElement?.outerHTML?.slice(0,100)}))}
 loc(target){return typeof target==='string'?this.p.locator(target):target}
 row(id){return this.loc((id.startsWith('PAY')?'#receipts':'#invoices')+' button:is(.row,.record)').filter({hasText:id})}
 async click(t){
  const l=this.loc(t)
  const a={context:this.label,step:this.mobile?'tap':'click',target:l.toString()};this.log.actions.push(a)
  try{if(this.mobile)await l.tap();else await l.click();await this.p.waitForTimeout(75)}catch(e){a.error=e.message;throw e}
 }
 async type(t,value){
  const l=this.loc(t);await this.click(l)
  if(!await l.evaluate(el=>document.activeElement===el))throw Error('No input focus '+l)
  const n=await l.inputValue()
  if(n){if(this.mobile){await this.p.keyboard.press('End');for(const c of n)await this.p.keyboard.press('Backspace')}else{await this.p.keyboard.press('Control+a');await this.p.keyboard.press('Backspace')}}
  await this.p.keyboard.type(String(value))
  this.log.actions.push({context:this.label,step:'type',field:l.toString(),value})
 }
 async view(part){
  if(!this.mobile || await this.loc('#'+part+' input[type=search]').isVisible())return
  if(await this.loc('#sheet[open]').isVisible())await this.click('#sheet .dismiss')
  await this.click(this.alias==='W15'?'#show-'+part:'[data-view="'+part+'"]')
 }
 async pair(r='PAY-902',i='INV-2402'){
  if(this.mobile&&this.alias==='W06'&&await this.loc('#sheet[open]').isVisible())await this.click('#sheet .dismiss')
  for(const id of [r,i]){
   if(!id)continue
   const row=this.row(id)
   if(await row.count() && await row.getAttribute('aria-pressed')==='true')continue
   await this.view(id.startsWith('PAY')?'receipts':'invoices')
   await this.click(row)
  }
  if(this.mobile&&this.alias==='W06'&&!await this.loc('#amount').isVisible())await this.click('#review')
 }
 async allocate(amt){
  await this.type('#amount',amt)
  await this.click(this.submit)
 }
 async filter(part,query='Ari Lee'){
  await this.view(part)
  await this.type('#'+part+' input[type="search"]',query)
 }
 async fileAction(btn){
  if(!await this.loc(btn).isVisible())await this.click(this.menu)
 }
 async download(name,ext='json'){
  const btn=ext==='json'?this.down:this.csv
  await this.fileAction(btn)
  const [d]=await Promise.all([this.p.waitForEvent('download'),this.click(btn)])
  const out=path.join(this.dir,name+'.'+ext)
  await d.saveAs(out)
  this.log.downloads.push({context:this.label,filename:d.suggestedFilename(),path:path.relative(__dirname,out),bytes:fs.statSync(out).size})
  return out
 }
 async receive(file){
  await this.fileAction(this.open)
  const [picker]=await Promise.all([this.p.waitForEvent('filechooser'),this.click(this.open)])
  await picker.setFiles(file)
  this.log.actions.push({context:this.label,step:'chooseFile',file:path.relative(__dirname,file)})
  await this.p.waitForTimeout(300)
  if(await this.loc(this.confirm).isVisible())await this.click(this.confirm)
  await this.p.waitForTimeout(110)
 }
 async observe(key,wait=0,snap=true){
  if(wait)await this.p.waitForTimeout(wait)
  const viewport=await this.viewport()
  const o=this.log.observations[key]={context:this.label,time:new Date().toISOString(),wait,viewport,actions:this.log.actions.length,events:this.log.events.length,text:await this.loc('body').innerText(),fields:await this.p.evaluate(()=>[...document.querySelectorAll('input,select,button[aria-pressed=true],button:disabled')].filter(e=>e.getClientRects().length).map(e=>({id:e.id,label:e.getAttribute('aria-label'),val:e.value,pressed:e.getAttribute('aria-pressed'),disabled:e.disabled,text:(e.innerText||'').slice(0,100)})))}
  if(snap){
   const out=path.join(this.dir,key+'.png')
   await this.p.screenshot({path:out,fullPage:false})
   o.img=path.relative(__dirname,out)
  }
  this.flush();return o
 }
 flush(){json(path.join(this.dir,'trace.json'),this.log)}
 async end(){if(this.ctx)await this.ctx.close();this.log.end=new Date().toISOString();this.flush()}
}
module.exports={launch,Case,root,json,products,widths}

