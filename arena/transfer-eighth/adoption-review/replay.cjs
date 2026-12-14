// Run from arena/transfer-eighth with Node and project Playwright.
const {chromium}=require('playwright'), fs=require('fs'), http=require('http'), path=require('path'), assert=require('assert');
const folder='adoption-review/'+(process.argv[2]||'supplement');
fs.mkdirSync(folder,{recursive:true});
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')), save=(f,o)=>fs.writeFileSync(f,JSON.stringify(o,null,2)+'\n')
const ids=read('identity-reveal.json'), sample=read('inputs/tool-loans/sample.json')
const now=()=>new Date().toISOString()
let base, origin, browser
const server=http.createServer((req,res)=>{
 const url=decodeURIComponent(new URL(req.url,origin).pathname).slice(1)||'index.html'
 const file=path.join(base,url), ext=path.extname(file)
 const mime={'.html':'text/html; charset=UTF-8','.css':'text/css','.js':'text/javascript','.wasm':'application/wasm','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'}
 if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':mime[ext]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(file).pipe(res)
})
const results=[]
async function fresh(record) {
 const ctx=await browser.newContext({serviceWorkers:'block',locale:'en-US',viewport:{width:1440,height:900},deviceScaleFactor:1,isMobile:false,hasTouch:false})
 ctx.setDefaultTimeout(3200)
 await ctx.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort())
 ctx.on('dialog',async d=>{record.dialogs.push(d.message());await d.dismiss()})
 ctx.on('weberror',e=>record.errors.push(e.error().message))
 return ctx
}
async function open(ctx,r){
 const p=await ctx.newPage()
 await p.goto(origin+'/index.html')
 r.events.push({at:now(),site:base,url:p.url(),dimensions:await p.evaluate(()=>[innerWidth,innerHeight,visualViewport.scale])})
 return p
}
async function tl(ctx,r,dir,upgraded){
 const note='研習，借出\nÉté'+(r.group===3?'':'.')
 r.note=note
 let p=await open(ctx,r)
 const click=async x=>{await p.locator(x).click();r.events.push(x)}
 const btn=async name=>{await p.getByRole('button',{name}).click();r.events.push(name.toString())}
 const dl=async state=>{
  await click('#filesButton')
  const [d]=await Promise.all([p.waitForEvent('download'),click('#exportWork')])
  const f=path.join(dir,state+'.json');await d.saveAs(f)
  r.events.push({state,file:f,at:now()})
  if(await p.locator('#exportWork').isVisible())await p.keyboard.press('Escape')
  const w=read(f)
  const l=w.loans.find(x=>x.id==='L-009')
  r[state]=l
  assert.deepStrictEqual(w.assets,sample.assets);assert.deepStrictEqual(w.members,sample.members);assert.equal(w.asOf,sample.asOf)
  assert.deepStrictEqual(w.loans.filter(x=>x.id!=='L-009'),sample.loans)
  assert.equal(w.loans.length,9)
  assert.deepStrictEqual(l,{id:'L-009',memberId:'M-003',borrowedOn:'2026-12-14',dueOn:'2026-12-21',note,items:[{assetId:'T-004',returnedOn:state==='returned'?'2026-12-14':null}]})
 }
 await click('#filesButton')
 const [fc]=await Promise.all([p.waitForEvent('filechooser'),click('#importWork')])
 await fc.setFiles('inputs/tool-loans/sample.json')
 await p.locator('#files').waitFor({state:'hidden'})
 r.events.push('sample.json')
 await click('#newLoan');await click('#member');await btn(/M-003/);await click('#asset');await btn(/T-004/)
 await p.locator('#due').fill('2026-12-21');await p.locator('#note').fill(note);r.events.push(['2026-12-21',note])
 await click('#submitLoan');await dl('original')
 await p.close();base=upgraded;p=await open(ctx,r);await dl('migrated')
 await btn(/Return .*T-004/);await dl('returned')
 await click('#undo');await dl('undone')
}
async function sw(ctx,r,dir,role){
 const state=async p=>p.evaluate(()=>({header:document.querySelector('h1')?.innerText,editor:document.querySelector('#editor')?.innerText,status:document.querySelector('#status')?.innerText,result:document.querySelector('#result')?.innerText,demo:[...document.querySelectorAll('#status [data-action=loadDemo]')].some(e=>e.offsetWidth>0)}))
 const p=await open(ctx,r)
 const demo=p.locator('#status [data-action=loadDemo]')
 await demo.waitFor({state:'visible'})
 r.start=await state(p)
 if(role==='demo'){
  await demo.click();r.events.push('demo database');await p.waitForTimeout(800)
  r.demo=await state(p)
  await p.keyboard.press('Control+/');r.events.push('Control+/');await p.waitForTimeout(120)
  r.tables=await state(p)
  await p.locator('#toolbar a[href="settings.html"]').click();r.events.push('settings')
  await p.waitForURL('**/settings.html')
  r.settings=await p.locator('h1').innerText()
  r.demoOK=/10 rows/i.test(r.demo.status)&&r.demo.result.includes("Diane")&&/select \* from employees/i.test(r.demo.editor)
  r.schemaOK=/2 tables/.test(r.tables.status)&&r.tables.result.includes("employees")
 } else {
  await p.locator('#editor').click()
  const sql='select 54321, 17423'
  await p.keyboard.insertText(sql);r.events.push(sql)
  await p.keyboard.press('Home')
  for(let i=0;i<12;i++)await p.keyboard.press('Shift+ArrowRight')
  r.selected=await p.evaluate(()=>window.getSelection().toString())
  assert.equal(r.selected,'select 54321')
  await p.keyboard.press('Control+Enter');r.events.push('Control+Enter');await p.waitForTimeout(380)
  r.executed=await state(p)
  await p.close()
  const again=await open(ctx,r)
  await again.waitForTimeout(420)
  r.reopened=await state(again)
  r.selectionOK=r.executed.result.includes('54321')&&!r.executed.result.includes('17423')
  r.fullAfterReopen=r.reopened.editor===sql
 }
}
async function visit(task,group,i,role) {
 const orig='inputs/'+task+'/product'
 const target=i.id==='original'?orig:'firsts/'+i.id+'/site'
 base=task==='tool-loans'?orig:target
 const r={task,group,id:i.id,alias:i.alias,role,start:now(),browser:browser.version(),events:[],errors:[],dialogs:[]}
 const dir=path.join(folder,task,'group-'+group,i.alias,role)
 fs.mkdirSync(dir,{recursive:true})
 const ctx=await fresh(r)
 try{
  if(task==='tool-loans')await tl(ctx,r,dir,target)
  else await sw(ctx,r,dir,role)
  r.completed=true
 }catch(e){
  r.error=e.stack
  const p=ctx.pages().at(-1)
  if(p){await p.screenshot({path:path.join(dir,'interruption.png')});r.visible=await p.locator('body').innerText()}
 }finally{
  await ctx.close();r.end=now();save(path.join(dir,'journey.json'),r);results.push(r)
  console.log(group,i.alias,role,r.completed||r.error.slice(0,150),r.demoOK??'',r.schemaOK??'',r.selectionOK??'',r.reopened?.demo??'',r.fullAfterReopen??'')
 }
}
async function run(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 origin='http://127.0.0.1:'+server.address().port
 try{
  browser=await chromium.launch({headless:true,args:['--disable-gpu']})
  for(const task of ['tool-loans','sql-workspaces']){
   for(let group=1;group<=3;group++){
    const members=ids.filter(i=>i.task===task&&i.repetition===group).sort((a,b)=>a.position-b.position)
    members.unshift({id:'original',alias:'original'})
    for(const row of members)for(const role of task==='tool-loans'?['migration']:['demo','selection']){
     if(process.argv[3]&&!process.argv[3].split(',').includes(row.alias))continue
     await visit(task,group,row,role)
    }
   }
  }
 }finally{
  if(browser)await browser.close()
  await new Promise(resolve=>server.close(resolve))
  save(folder+'/results.json',{ended:now(),browserAndServerClosed:true,results})
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})

