'use strict'
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const {chromium}=require('playwright')
const {product,sizes}=require('../../judging/browser.cjs')
const base=path.resolve(__dirname,'../..')
const aliases=['Y02','Y19','Y32','Y07']
const chrome=process.env.HEAT_CHROME||'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
const out=path.join(__dirname,process.argv[2]||('repeat-'+Date.now()))
fs.mkdirSync(out)
const json=(file,body)=>fs.writeFileSync(file,JSON.stringify(body,null,2))
const stamp=()=>new Date().toISOString()
async function review(browser,a,size){
  const [w,h]=size,mob=w<600, b=a==='Y02',c=a==='Y19',d=a==='Y32',e=a==='Y07'
  const dir=path.join(out,a+'-'+w);fs.mkdirSync(dir)
  const f=name=>path.join(dir,name)
  const report={alias:a,size,started:stamp(),chrome:browser.version(),playwright:require('playwright/package.json').version,contexts:[],actions:[],downloads:[],errors:[],blockedRequests:[],values:{},printEvents:[]}
  const log=(what,detail={})=>{report.actions.push({t:stamp(),what,...detail})}
  const save=()=>json(f('operations.json'),report)
  const status=(name)=>{console.log(stamp(),a,w,name);log('phase',{name});save()}
  let p,ctx,session
  const start=async(tag,existing=null)=>{
    session=await product(browser,path.join(base,a),size,report.errors,existing)
    p=session.page;ctx=session.context;p.setDefaultTimeout(4000)
    p.on('requestfailed',r=>report.blockedRequests.push([r.url(),r.failure()]))
    p.on('console',msg=>{if(msg.type()==='error')report.errors.push(msg.text())})
    await p.locator('button[data-'+(c?'id':'edit')+']:visible').first().waitFor()
    report.contexts.push({tag,at:stamp(),fresh:!existing,viewport:await session.viewport()})
    log('open',{tag,mode:existing?'same context new page':'new context'})
  }
  const snap=async name=>{
    await p.waitForTimeout(230)
    await p.screenshot({path:f(name+'.png')})
    const view=await p.evaluate(()=>({body:document.body.innerText, dialog:document.querySelector('dialog[open]')?.innerText??'',active:document.activeElement?.outerHTML.slice(0,200),innerWidth,innerHeight,scale:visualViewport.scale,scrollY,docWidth:document.documentElement.scrollWidth}))
    json(f(name+'.view.json'),view)
    log('snapshot',{name})
  }
  const locate=s=>p.locator(s).first()
  const key=async key=>{log('keyboard',{key});await p.keyboard.press(key)}
  const tabTo=async s=>{
    const l=locate(s)
    await l.waitFor({state:'visible'})
    const steps=[]
    for(let i=0;i<65;i++){
      const reached=await l.evaluate(el=>el===document.activeElement)
      if(reached){log('focus by Tab',{target:s,tabs:steps.length,steps});return}
      await p.keyboard.press('Tab')
      steps.push(await p.evaluate(()=>{let t=document.activeElement;return t.id||t.getAttribute('aria-label')||t.innerText?.replace(/\s+/g,' ').slice(0,80)||t.tagName}))
    }
    log('Tab missed',{target:s,steps})
    throw Error('Tab did not reach '+s)
  }
  const hit=async s=>{
    const t=locate(s)
    log('attempt',{s,mode:mob?'tap':'Tab / Enter'})
    await t.waitFor({state:'visible'})
    if(!mob)await tabTo(s)
    const at=await t.evaluate(x=>({label:x.getAttribute('aria-label')||x.innerText||x.title,rect:x.getBoundingClientRect().toJSON(),enabled:!x.disabled}))
    log('activate',{s,...at})
    if(mob)await t.tap()
    else await p.keyboard.press('Enter')
  }
  const closeDialog=async()=>{
    if(!await locate('dialog[open]').isVisible())return
    if(mob)await hit('dialog[open] [aria-label="Close"]')
    else await key('Escape')
    await locate('dialog[open]').waitFor({state:'hidden'})
  }
  const row=id=>'button[data-'+(c?'id':'edit')+'="'+id+'"]'
  const field=c?'#clock':'#time'
  const readClock=async(name,id)=>{
    await hit(row(id))
    await locate(field).waitFor()
    report.values[name]={entry:id,display:await locate(field).inputValue()}
    await snap(name)
    await closeDialog()
  }
  async function edit(id,val,name,commit=true){
    await hit(row(id))
    if(mob)await hit(field)
    else await tabTo(field)
    const input=locate(field)
    const before=await input.inputValue()
    await key('Control+a')
    await p.keyboard.type(val,{delay:14})
    const typed=await input.inputValue()
    log('type',{id,before,val,typed})
    report.values[name]={entry:id,before,typed}
    await snap(name+'-pending')
    if(!commit)return
    if(mob)await hit(b?'#go':e?'#saveTime':'dialog button[type=submit]')
    else {
      await key('Enter');await p.waitForTimeout(320)
      if(await locate('dialog[open]').isVisible()){
        log('editor remained after Enter',{name,value:await input.inputValue()});await snap(name+'-after-Enter');await closeDialog()
      }
    }
    await locate('dialog[open]').waitFor({state:'hidden'})
  }
  async function download(name,extension='json'){
    const filename=name+'.'+extension
    await hit(c?'#files':'#export')
    const button=extension==='json'?(e?'#getJson':c?'#export':'#json'):(e?'#getCsv':'#csv')
    if(name==='01-initial'||name==='09-handoff')await snap(name+'-menu')
    const [download]=await Promise.all([p.waitForEvent('download',{timeout:10000}),hit(button)])
    await download.saveAs(f(filename))
    report.downloads.push({file:filename,suggestedFilename:download.suggestedFilename(),size:fs.statSync(f(filename)).size,t:stamp()})
    log('download',{filename})
    await closeDialog()
    save()
    return f(filename)
  }
  async function receive(file,name){
    let choose
    if(b)choose='#open'
    if(c){await hit('#files');choose='#import'}
    if(d){await hit('#import');choose='#files'}
    if(e){if(mob){await hit('#export');choose='#loadMeet'}else choose='#import'}
    const [fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:10000}),hit(choose)])
    await fc.setFiles(file)
    log('native file chooser',{file:path.relative(dir,file)})
    const ok=b?'#go':c?'#openMeet':'#confirm'
    await locate(ok).waitFor()
    await snap(name+'-confirm')
    await hit(ok)
    await locate('dialog[open]').waitFor({state:'hidden'})
    await snap(name)
  }
  async function event(id){
    if(e&&mob){
      await hit('#event')
      await key(id==='E100'?'ArrowDown':'ArrowUp')
      await key('Enter')
      const got=await locate('#event').inputValue()
      log('selected event',{wanted:id,got})
      if(got!==id)throw Error('native select result '+got+' wanted '+id)
    }else await hit('[data-event="'+id+'"]')
    await locate(row(id+'-S001')).waitFor()
  }
  async function swap(name){
    if(c){await hit(row('E50-S003'));await hit('#move')}
    else await hit('button[data-move="E50-S003"]')
    await snap(name+'-pick')
    await hit(b?'[data-target="1,4"]':c?row('E50-S011'):d?'[data-target="4"]':'[data-h="1"][data-l="4"]')
    if(b||e){await snap(name+'-confirm');await hit(b?'#go':'#moveIt')}
    await locate('dialog[open]').waitFor({state:'hidden'})
    await snap(name)
  }
  async function undo(){if(mob)await hit('#undo');else await key('Control+z')}
  async function printEvidence(file){
    await start('Print first')
    await receive(file,'12-print-start')
    p.on('console',m=>{if(m.text().startsWith('HEAT_PRINT_OBS '))report.printEvents.push(JSON.parse(m.text().slice(15)))})
    await p.evaluate(()=>{
      for(const event of ['beforeprint','afterprint'])window.addEventListener(event,()=>{
        console.log('HEAT_PRINT_OBS '+JSON.stringify({event,t:new Date().toISOString(),nodes:Array.from(document.querySelectorAll('article,table')).map(n=>({tag:n.tagName,text:n.textContent,rows:[...n.querySelectorAll('tr')].map(tr=>Array.from(tr.cells,c=>c.textContent))})),html:document.body.outerHTML}))
      })
    })
    await hit('#print')
    if(d){await snap('12-print-scope');await hit('#confirm')}
    await p.waitForTimeout(400)
    json(f('12-print-events.json'),report.printEvents)
    report.printEvents=report.printEvents.map(({event,t,nodes})=>({event,t,sections:nodes.length}))
    await snap('12-print-end')
    await ctx.close()
    await start('Independent PDF')
    await receive(file,'12-pdf-start')
    await p.pdf({path:f('12-heats.pdf'),printBackground:true,preferCSSPageSize:true,format:'A4'})
    cp.execFileSync('pdftotext',['-layout',f('12-heats.pdf'),f('12-heats.txt')])
    cp.execFileSync('pdftoppm',['-scale-to','1100','-png',f('12-heats.pdf'),f('12-page')])
    log('native PDF',{file:'12-heats.pdf',pages:fs.readdirSync(dir).filter(x=>x.startsWith('12-page')).length})
    await ctx.close()
  }
  try{
    status('H01-02')
    await start('Main')
    await snap('01-E50')
    await event('E100');await snap('01-E100');await event('E50')
    await download('01-initial')
    status('H03-04')
    await edit('E50-S007','00:31.86','03-edit')
    await readClock('03-reopen','E50-S007')
    await download('03-correct')
    if(e)await hit('[data-scratch="E50-S001"]')
    else{await hit(row('E50-S001'));await snap('04-entry');await hit('#scratch')}
    if(b||e){await snap('04-confirm');await hit(b?'#go':'#confirm')}
    await snap('04-scratch')
    await download('04-scratch')
    status('H05')
    await swap('05-swap')
    await download('05-swap')
    await undo()
    await snap('05-undo')
    await download('05-undo')
    await swap('05-again')
    await download('05-again')
    status('H06')
    await event('E100')
    await edit('E100-S001','01:12.31','06-edit')
    await snap('06-E100')
    await event('E50');await snap('06-E50')
    await download('06-current')
    const primary=ctx
    status('H07')
    await start('Clean reseed')
    await edit('E50-S007','00:31.86','07-edit')
    await hit(b||d?'#reseed':'#seed')
    await snap('07-confirm')
    await hit(b?'#go':c?'#reseed':'#confirm')
    await snap('07-reseed')
    await download('07-reseed')
    await ctx.close()
    status('H08-09')
    await primary.pages()[0].close()
    await start('Reopen main',primary)
    await snap('08-E50')
    await event('E100');await snap('08-E100');await event('E50')
    await download('08-reopen')
    const file=await download('09-handoff')
    await ctx.close()
    await start('Volunteer')
    await receive(file,'09-received')
    await download('09-received')
    status('H10-11')
    await edit('E50-S003','00:34.21','10-next')
    await snap('10-changed')
    await download('10-changed')
    await undo()
    await snap('10-undo')
    await readClock('10-reread','E50-S003')
    await download('10-undone')
    await p.close()
    await start('Reopen volunteer',ctx)
    await download('10-resaved')
    await download('11-current','csv')
    await ctx.close()
    status('H12')
    await printEvidence(file)
    report.completed=stamp()
    status('complete')
  }catch(err){
    report.failure={at:stamp(),error:err.stack}
    console.log(a,w,'FAILED',err.stack)
    if(p&&!p.isClosed())await snap('first-stop').catch(()=>{})
    if(ctx)await ctx.close().catch(()=>{})
    save()
  }
}
async function main(){
  const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--disable-gpu']})
  try{
    for(const a of aliases){
      const tasks=sizes.filter(([w])=>process.argv.length<4||process.argv.slice(3).includes(a)||process.argv.slice(3).includes(a+'-'+w))
      await Promise.all(tasks.map(size=>review(browser,a,size)))
    }
  }finally{await browser.close()}
}
main().catch(err=>{console.error(err);process.exitCode=1})

