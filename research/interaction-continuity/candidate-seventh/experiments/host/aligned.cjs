const {chromium}=require('playwright')
const path=require('path'), fs=require('fs')
const upstream=path.resolve(__dirname,'../../../../../arena/transfer-sixth/inputs/graph-notes/product')
const modes=process.argv.slice(2)
const root='http://stage.localhost/'
const source='digraph Set {\n  rankdir=LR;\n  stage -> hall;\n  hall -> garden;\n}'
const drift='  annex -> garden [label="Dance"];\n'
const expected=source.replace('  rankdir=LR;',drift+'  rankdir=LR;')
const read=file=>fs.readFileSync(path.resolve(__dirname,file),'utf8')
async function run(browser,mode,cold,w=1600){
 const dir=path.join(__dirname,'aligned',mode+'-'+(cold?'first':'repeat')+'-'+w)
 fs.mkdirSync(dir,{recursive:true})
 const out={mode,cold,w,expected,browser:browser.version(),steps:[],errs:[],tokens:null,cost:null}
 const ctx=await browser.newContext({viewport:{width:w,height:900},acceptDownloads:true})
 const p=await ctx.newPage();p.setDefaultTimeout(2800)
 p.on('pageerror',e=>out.errs.push(e.message))
 await p.route('**/*',route=>{
  const f=new URL(route.request().url()).pathname.slice(1)||'index.html'
  if(f==='index.html'){
   const tool=mode==='original'?'':'<script>'+read('toolbar.js')+'\n'+read(mode+'.js')+'</script>'
   return route.fulfill({contentType:'text/html',body:read(path.join(upstream,f)).replace('</body>',tool+'</body>')})
  }
  return fs.existsSync(path.join(upstream,f))?route.fulfill({path:path.join(upstream,f)}):route.fulfill({status:404,body:''})
 })
 await p.addInitScript(()=>{
  window.focusEvents=[]
  for(const type of ['focusin','focusout','keydown','input'])document.addEventListener(type,e=>focusEvents.push([Math.round(performance.now()),type,e.target.className||e.target.id||e.target.tagName,e.key||e.data||null]),true)
 })
 const step=async name=>{
  const snap=await p.evaluate(()=>{
   const editor=document.getElementById('editor').env.editor,rack=document.getElementById('options')
   const controls=Array.from(rack.querySelectorAll('button,select,a,input:not([type=hidden])')).filter(el=>el.getBoundingClientRect().width).map(el=>{const rect=el.getBoundingClientRect();return [el.id||el.textContent,Math.round(rect.left),Math.round(rect.right),rect.right>innerWidth]})
   return {focus:document.activeElement.className||document.activeElement.id,search:document.querySelector('.ace_search_field')?.value,source:editor.getValue(),nodes:[...document.querySelectorAll('#review g.node title')].map(el=>el.textContent),url:location.href,controls,events:focusEvents.splice(0)}
  })
  out.steps.push([name,snap]);return snap
 }
 const download=async (label,loc)=>{
  const [f]=await Promise.all([p.waitForEvent('download'),loc.click()])
  const name=label+'-'+f.suggestedFilename()
  await f.saveAs(path.join(dir,name))
  const raw=read(path.join(dir,name))
  out[label]={name,isCurrent:raw===expected,includesEdit:raw.includes('Dance')}
 }
 try{
 await p.goto(root+'?engine=circo#'+encodeURIComponent(source))
 await p.locator('#review g.node').first().waitFor({timeout:5000})
 await step('open');await p.locator('#editor').click()
 await p.keyboard.press('Control+Home');await p.keyboard.press('ArrowDown');await p.keyboard.press('Home');await p.keyboard.press('Home');await p.keyboard.insertText(drift)
 await step('changed')
 if(mode!=='original')await download('immediate',p.getByRole('button',{name:'Save DOT'}))
 await p.locator('#review g.node title').filter({hasText:'annex'}).waitFor({state:'attached'})
 await step('rendered')
 await download('drawing',p.locator('#download'))
 if(mode!=='original')await download('settled',p.getByRole('button',{name:'Save DOT'}))
 await p.locator('#editor').click()
 if(!cold){
 await p.keyboard.press('Control+f');await p.waitForTimeout(350);await step('keyboard')
 await p.keyboard.press('Escape');await p.waitForTimeout(170);await step('closed')
 }
 if(mode==='original')await p.keyboard.press('Control+f')
 else await p.getByRole('button',{name:'Find',exact:true}).click()
 await p.waitForTimeout(450)
 const ready=await step('after find')
 await p.screenshot({path:path.join(dir,'focus.png')})
 await p.keyboard.press('Control+a');await p.keyboard.insertText('hall')
 await p.waitForTimeout(250)
 const typed=await step('type');await p.keyboard.press('Escape');await p.waitForTimeout(100)
 const closed=await step('escape')
 out.find={ready:ready.focus,intoSearch:typed.search==='hall',intact:typed.source===expected,focusAfter:closed.focus}
 if(typed.source===expected){await p.keyboard.press('Control+z');await p.waitForTimeout(80);out.undo=(await step('undo')).source===source;await p.keyboard.press('Control+Shift+z');await p.waitForTimeout(80);out.redo=(await step('redo')).source===expected}
 await p.waitForTimeout(1600)
 await step('before reload');await p.reload();await p.waitForTimeout(550);out.reloaded=(await step('reload')).source===expected
 }catch(e){out.errs.push(e.message);await p.screenshot({path:path.join(dir,'failure.png')})}
 finally{fs.writeFileSync(path.join(dir,'evidence.json'),JSON.stringify(out,null,1));await ctx.close()}
 console.log(mode,cold,w,out.immediate?.isCurrent,out.settled?.isCurrent,out.drawing?.includesEdit,JSON.stringify(out.find),out.undo,out.redo,out.reloaded,out.errs.map(e=>e.slice(0,100)),JSON.stringify(out.steps[0][1].controls.filter(c=>c[3])))
}
;(async()=>{const b=await chromium.launch({args:['--disable-gpu']});try{for(const mode of modes){await Promise.all([run(b,mode,true),run(b,mode,false)]);if(mode!=='original')await run(b,mode,false,1366)}}finally{await b.close()}})()
