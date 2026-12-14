const {chromium}=require('playwright'), fs=require('node:fs'), path=require('node:path')
const here=__dirname, base=path.resolve(here,'../..'), origin='http://product.test'
const sizes=[[1440,900],[390,640],[320,480]]
const ids={
 Y25:{menu:'#menu',original:'#original',examples:'#examples',save:'#save',open:'#open',diag:'#diagram-btn',dot:'#toggle-btn',pick:'#node-id',options:'#menu',zin:'#plus',zout:'#minus',fit:'#fit'},
 Y31:{menu:'#tools',original:'#original-example',save:'#save-review',open:'#open-review',diag:'#diagram-btn',dot:'#dot-btn',split:'#toggle-btn',pick:'#node-list',options:'#tools',zin:'#zoom-in',zout:'#zoom-out',fit:'#fit'},
 Y18:{menu:'#file-menu',original:'#original',save:'#save-file',open:'#open-file',diag:'#toggle-btn',dot:'#source',split:'#both',pick:'#pick',options:'#export-menu',zin:'#zoom-in',zout:'#zoom-out',fit:'#zoom-fit'},
 Y24:{menu:'#menu',original:'#original',save:'#save',open:'#open',diag:'#toggle-btn',dot:'#dot',split:'#split',pick:'#nodes',options:'#menu',zin:'#zoom-in',zout:'#zoom-out',fit:'#fit'}
}
const aliases=Object.keys(ids)
const src=fs.readFileSync(path.join(base,'visual-inputs/graph-review.dot'),'utf8'), east='Draft, "北場"\n先核對兩條回路', west='West review; separate record.'
const now=()=>new Date().toISOString()
const save=(file,data)=>fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n')
class Trial{
 constructor(browser,alias,size,dir,report){
  this.browser=browser;this.a=alias;this.id={...ids[alias]};this.size=size;this.mobile=size[0]<500;this.dir=dir;this.report=report
  fs.mkdirSync(dir,{recursive:true});this.root=path.join(base,alias);this.contexts=[]
 }
 async init(url=origin+'/',tag='sender'){
  this.tag=tag
  const [width,height]=this.size, mobile=this.mobile, context=await this.browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',acceptDownloads:true})
  this.contexts.push(context)
  await context.route('**/*',route=>{
    const u=new URL(route.request().url())
    if(u.origin!==origin){this.report.blocked.push({tag,time:now(),action:'abort',url:String(u)});return route.abort('blockedbyclient')}
    let rel=decodeURIComponent(u.pathname.replace(/^\/site\//,'/'))
    if(rel==='/' || rel==='/site') rel='/index.html'
    if(this.upstream&&['/index.html','/main.js','/style.css'].includes(rel))rel='/'+(this.a==='Y31'?'original':'upstream')+rel+(this.a==='Y25'&&rel==='/index.html'?'.txt':'')
    const file=path.join(this.root,rel)
    if(this.report.requests)this.report.requests.push({tag,time:now(),requested:u.pathname,file:rel})
    if(!file.startsWith(this.root+'/')||!fs.existsSync(file)){this.report.errors.push({tag,missing:u.pathname});return route.fulfill({status:404,body:'Missing'})}
    return route.fulfill({path:file,...(rel.endsWith('.html.txt')?{contentType:'text/html; charset=utf-8'}:{})})
  })
  const p=this.p=await context.newPage();p.setDefaultTimeout(3200)
  p.on('pageerror',e=>this.report.errors.push({tag,error:String(e)}))
  p.on('console',e=>{if(e.type()==='error')this.report.errors.push({tag,console:e.text().slice(0,300)})})
  p.on('dialog',async d=>{this.event('dialog',d.message());await d.accept()})
  this.event('new clean context',url)
  await p.goto(url,{waitUntil:'load',timeout:20000})
  await p.locator('g.node').first().waitFor({state:'visible',timeout:10000});await this.pause(250)
  return p
 }
 event(type,what){this.report.events.push({time:now(),tag:this.tag,type,what})}
 async pause(ms=180){await this.p.waitForTimeout(ms)}
 loc(q){return typeof q==='string'?this.p.locator(q).first():q}
 async seen(q){return await this.loc(q).isVisible()}
 async act(q,pos){const l=this.loc(q);this.event(this.mobile?'tap':'click',String(l)); await l[this.mobile?'tap':'click'](pos?{position:pos}:{});await this.pause(85)}
 async key(k){this.event('key',k);await this.p.keyboard.press(k)}
 async type(s){this.event('keyboard.insertText',s);await this.p.keyboard.insertText(s)}
 async openVisible(q,menu=this.id.menu){if(!await this.seen(q)){await this.act(menu);await this.pause(120)}}
 async dismiss(){
  const sel=this.a==='Y25'?'#menu':this.a==='Y31'?'#tools':null
  if(sel&&await this.seen(sel)&&await this.loc(sel).getAttribute('aria-expanded')==='true')await this.act(sel)
  if(this.a==='Y18'&&await this.seen('#format select'))await this.act('#export-menu')
 }
 async example(){if(this.a==='Y25'){await this.openVisible(this.id.examples);await this.act(this.id.examples)}
  else await this.openVisible(this.id.original)
  await this.act(this.id.original);await this.pause(540);await this.dismiss()
 }
 async toDot(){if(!await this.seen('#editor .ace_content'))await this.act(this.id.dot);await this.pause()}
 async toGraph(){if(!await this.seen('g.node'))await this.act(this.id.diag);await this.pause()}
 async dotInput(text){
  await this.toDot();await this.act('#editor .ace_scroller',{x:40,y:35});await this.key('Control+a');await this.type(text);await this.pause(610)
 }
 async choose(q,v){
  const l=this.loc(q)
  const i=await l.evaluate((el,v)=>[...el.options].findIndex(o=>o.value===v||o.text===v),v)
  if(i<0)throw Error('missing option '+v)
  this.event('native select via Home and arrows',v)
  await this.act(q);await this.key('Home');for(let j=0;j<i;j++)await this.key('ArrowDown');await this.key('Enter');await this.pause(370)
  if(await l.inputValue()!==v)throw Error('native picker still '+await l.inputValue()+' expected '+v)
 }
 async engine(v){
  await this.openVisible('#engine select',this.id.options);await this.choose('#engine select',v);await this.dismiss();await this.pause(350)
 }
 async select(id){const l=this.p.locator('g.node').filter({has:this.p.locator('title').filter({hasText:new RegExp('^'+id+'$')})}).first();await this.act(l);await this.pause(180)}
 async note(t){await this.act('#note');await this.key('Control+a');await this.type(t);await this.pause(300)}
 async transfer(prefix='sender'){
  await this.openVisible(this.id.save)
  const [d]=await Promise.all([this.p.waitForEvent('download',{timeout:4500}),this.act(this.id.save)])
  const file=prefix+'-'+path.basename(d.suggestedFilename());await d.saveAs(path.join(this.dir,file));this.report.downloads.push({file,suggested:d.suggestedFilename(),bytes:fs.statSync(path.join(this.dir,file)).size});await this.dismiss();return file
 }
 async receive(file,tag='receiver'){
  await this.init(origin+'/',tag)
  if(this.a==='Y24'&&!await this.seen('#open'))this.id.open='#import'
  await this.openVisible(this.id.open)
  const [chooser]=await Promise.all([this.p.waitForEvent('filechooser',{timeout:4500}),this.act(this.id.open)])
  this.event('filechooser',file);await chooser.setFiles(path.join(this.dir,file));await this.pause(710);await this.dismiss()
 }
 async read(){
  return this.p.evaluate(q=>{
   const s=t=>document.querySelector(t),sel=s(q), vv=visualViewport
   return {viewport:{innerWidth,innerHeight,dpr:devicePixelRatio,visualViewport:{width:vv.width,height:vv.height,scale:vv.scale}},selected:sel?.value??sel?.textContent,note:s('#note')?.value,engine:s('#engine select')?.value,format:s('#format select')?.value,raw:s('#raw input')?.checked,
   nodeIds:[...document.querySelectorAll('g.node title')].map(n=>n.textContent),edges:[...document.querySelectorAll('g.edge title')].map(n=>n.textContent),
   incoming:s('#incoming,#in-list')?.innerText,outgoing:s('#outgoing,#out-list')?.innerText,focus:document.activeElement.id||document.activeElement.className?.toString(),
   cursor:s('#editor')?.env?.editor?.getCursorPosition(),selection:s('#editor')?.env?.editor?.getSelectedText(),handler:s('#editor')?.env?.editor?.getOption('keyboardHandler'),
   transform:s('g.svg-pan-zoom_viewport')?.getAttribute('transform'),graphBounds:s('g.graph')?.getBoundingClientRect().toJSON(),sourceScroll:s('#editor')?.env?.editor?.session?.getScrollTop(),
   dot:s('#editor')?.env?.editor?.getValue(),text:document.body.innerText.slice(0,3900)}
  },this.id.pick)
 }
 async shot(name,screenshot=true){
  const state=await this.read()
  if(screenshot){state.file=name+'.png';await this.p.screenshot({path:path.join(this.dir,state.file),timeout:5000})}
  this.report.states[name]={time:now(),tag:this.tag,...state};return state
 }
 async close(){for(const c of this.contexts)await c.close()}
}
async function run(out,fn){
 const browser=await chromium.launch({headless:true,executablePath:chromium.executablePath()})
 try{for(const a of aliases.filter(a=>!process.env.ALIAS||process.env.ALIAS.includes(a)))await Promise.all(sizes.filter(s=>!process.env.SIZE||process.env.SIZE.includes(String(s[0]))).map(async s=>{
   const report={alias:a,configured:s,started:now(),browser:browser.version(),events:[],states:{},downloads:[],errors:[],blocked:[],firstFailures:[],recovery:[]}
   const dir=path.resolve(here,out,a,s.join('x')),t=new Trial(browser,a,s,dir,report)
   try{await fn(t);console.log('done',a,s[0],Object.keys(report.states).length)}
   catch(e){report.failure=e.stack;console.log('stopped',a,s[0],e.message.slice(0,320));await t.shot('stopped').catch(()=>{})}
   finally{report.finished=now();save(path.join(dir,'observed.json'),report);await t.close()}
 }))}finally{await browser.close()}
}
module.exports={here,base,origin,src,east,west,ids,sizes,aliases,now,fs,path,save,run}
