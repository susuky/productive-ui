const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright')
const base=path.resolve(process.env.REVIEW_ROOT||path.resolve(__dirname,'../..')),out=path.resolve(process.env.REVIEW_OUTPUT||__dirname)
const aliases=['W24','W07','W34','W10'],sizes=[[1440,900],[390,640],[320,480]],now=()=>new Date().toISOString()
function save(file,data){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n')}
async function run(f) {
 const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.wav':'audio/wav'}
 const server=http.createServer((req,res)=>{
  const pname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname)
  const file=path.resolve(base,'.'+pname)
  if(![...aliases,'original'].some(id=>file.startsWith(path.join(base,id)+'/'))||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
  const size=fs.statSync(file).size,headers={'Content-type':types[path.extname(file)]||'application/octet-stream','Accept-Ranges':'bytes'}
  const m=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/),start=m?Number(m[1]):0,end=m&&m[2]?Number(m[2]):size-1
  if(m)headers['Content-Range']='bytes '+start+'-'+end+'/'+size
  headers['Content-Length']=end-start+1;res.writeHead(m?206:200,headers);fs.createReadStream(file,{start,end}).pipe(res)
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser
 try{browser=await chromium.launch({headless:true});await f(browser,'http://127.0.0.1:'+server.address().port)}
 finally{if(browser)await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));console.log('browser, HTTP server closed',now())}
}
const editButton={W24:'#edit',W07:'#details',W34:'#edit-selected',W10:'#details'}
const wave={W24:'#plot',W07:'#track',W34:'#wave',W10:'#waveform'}
const wait=ms=>new Promise(r=>setTimeout(r,ms))
class Work{
 constructor(browser,origin,alias,[width,height],folder){
 Object.assign(this,{browser,origin,alias,width,height,dir:path.join(out,folder,alias,width+'x'+height),touch:width!==1440})
 fs.mkdirSync(this.dir,{recursive:true});this.settings={viewport:{width,height},locale:'en-US',isMobile:this.touch,hasTouch:this.touch,deviceScaleFactor:1,serviceWorkers:'block',acceptDownloads:true}
 this.log={alias,startedAt:now(),settings:this.settings,version:browser.version(),origin,events:[],networkBlocked:[],browserErrors:[],firstFailures:[],recovery:[],downloads:[]}
 }
 record(kind,data={}){this.log.events.push({at:now(),kind,...data})}
 async context(entry=this.alias){await this.close();const ctx=this.ctx=await this.browser.newContext(this.settings)
 await ctx.route('**/*',route=>{let url=route.request().url();if(url.startsWith(this.origin+'/'))return route.continue();this.log.networkBlocked.push(url);return route.abort()})
 await this.tab(entry,true)}
 async tab(entry=this.alias,fresh=false){
 const ctx=this.ctx
 if(!fresh)await this.p.close()
 const p=this.p=await ctx.newPage();p.setDefaultTimeout(3200)
 p.on('pageerror',e=>this.log.browserErrors.push({at:now(),type:'pageerror',message:e.message}))
 p.on('console',msg=>{if(msg.type()==='error')this.log.browserErrors.push({at:now(),type:'console',message:msg.text(),location:msg.location()})})
 p.on('dialog',async d=>{this.record('dialog',{message:d.message()});await d.accept()})
 this.record(fresh?'fresh context':'same context new tab',{entry});await this.go(entry)}
 async go(entry=this.alias){await this.p.goto(this.origin+'/'+entry+'/index.html',{waitUntil:'load'});await wait(320);this.record('page',{entry,observed:await this.viewport()})}
 async close(){if(this.ctx){await this.ctx.close();this.ctx=null}}
 viewport(){return this.p.evaluate(()=>({innerWidth,innerHeight,scale:visualViewport.scale,dpr:devicePixelRatio,touch:navigator.maxTouchPoints,locale:navigator.language,scrollX,scrollY,documentWidth:document.documentElement.scrollWidth}))}
 loc(s){return typeof s==='string'?this.p.locator(s):s}
 async act(s,name){const l=this.loc(s);await l.scrollIntoViewIfNeeded();this.record(this.touch?'touch tap':'mouse click',{target:name||String(s),box:await l.boundingBox()});await(this.touch?l.tap():l.click());await wait(65)}
 async type(s,value){let l=this.loc(s);value=String(value)
 for(let i=0;i<3;i++){await this.act(l,s);await wait(110);let focus=await this.p.evaluate(()=>document.activeElement.id)
 await this.p.keyboard.press('Control+a');await this.p.keyboard.press('Backspace');let before=await l.inputValue()
 if(before==='')await this.p.keyboard.insertText(value)
 let after=await l.inputValue();let data={target:s,focus,before,expected:value,actual:after,attempt:i+1};this.record('select all, backspace, insert text on empty',data)
 if(before===''&&after===value){if(i>0)this.log.recovery.push({...data,at:now()});return}
 let shot=await this.shot('retry-'+this.log.firstFailures.length);this.log.firstFailures.push({at:now(),...data,shot});await wait(200)}
 throw Error('Could not edit '+s)}
 async shot(name,settleMs=120){await wait(settleMs);let shot=name+'.png';await this.p.screenshot({path:path.join(this.dir,shot),timeout:6000});this.record('screenshot',{shot,settleMs,observed:await this.viewport(),status:await this.p.locator('#status').textContent({timeout:300}).catch(()=>null)});return shot}
 async download(id,what='save'){const [file]=await Promise.all([this.p.waitForEvent('download',{timeout:4500}),this.act('#'+what)])
 let dest=path.join(this.dir,id+(what==='csv'?'.csv':'.json'));await file.saveAs(dest);const data={file:path.relative(out,dest),suggested:file.suggestedFilename(),bytes:fs.statSync(dest).size,at:now()};this.log.downloads.push(data);this.record('download',data);return dest}
 async open(file){const [chooser]=await Promise.all([this.p.waitForEvent('filechooser',{timeout:4500}),this.act('#open')]);await chooser.setFiles(file);await wait(320);this.record('open',{file:path.relative(out,file)})}
 async pick(id){let chosen=this.loc((this.touch&&this.alias==='W07'?'#overview':wave[this.alias])+' [aria-label*="'+id+'"]').filter({visible:true}).first();await this.act(chosen,'waveform '+id)}
 async edit(){await this.act(editButton[this.alias]);await this.loc('#editor').waitFor({state:'visible'});await wait(200)}
 async submit(){await this.act('button[type=submit]');await this.loc('#editor').waitFor({state:'hidden'})}
 async finish(name='log'){await this.close();this.log.endedAt=now();save(path.join(this.dir,name+'.json'),this.log)}
}
module.exports={base,out,aliases,sizes,now,save,run,editButton,wave,wait,Work,fs,path}
