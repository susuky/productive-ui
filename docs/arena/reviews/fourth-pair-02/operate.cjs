const fs=require('node:fs'), path=require('node:path'), http=require('node:http'), {chromium}=require('playwright')
const dir=process.argv[1]?path.dirname(path.resolve(process.argv[1])):null
const ext={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf'}
async function compare(root,run) {
 const packet=JSON.parse(fs.readFileSync(path.join(root,'review.json'),'utf8'))
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true})
 try {for (const [side,config] of Object.entries(packet.sides)){
  const input=path.join(root,path.dirname(config.entry)), fixture=file=>JSON.parse(fs.readFileSync(path.join(input,file),'utf8'))
  const server=http.createServer((req,res)=>{
   const file=path.join(input, decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname))
   if(!file.startsWith(input+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end()
   res.setHeader('Content-Type',ext[path.extname(file)]||'application/octet-stream')
   fs.createReadStream(file).pipe(res)
  })
  await new Promise(done=>server.listen(0,'127.0.0.1',done))
  const url='http://127.0.0.1:'+server.address().port+'/'+path.basename(config.entry)
  const contexts=[]
  async function open(device='desktop',setup=null,target=url){
    const [width,height]=packet.viewports[device], phone=device!=='desktop'
    const c=await browser.newContext({viewport:{width,height},isMobile:phone,hasTouch:phone,acceptDownloads:true,offline:target.startsWith('file:')})
    contexts.push(c)
    if(setup)await setup(c)
    const p=await c.newPage()
    p.setDefaultTimeout(2600)
    await p.goto(target)
    await p.waitForTimeout(220)
    return p
  }
  try{await run({browser,root,side,fixture,open})}finally{for(const c of contexts)await c.close();await new Promise(done=>server.close(done))}
 }}finally{await browser.close()}
}
const role=(p,r,name)=>p.getByRole(r,{name}), btn=(p,name)=>role(p,'button',name)
const body=async p=>(await p.locator('body').innerText()).replace(/\s+/g,' ').trim()
const dims=async p=>p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,document.documentElement.scrollHeight,innerHeight])
const focus=async p=>p.evaluate(()=>{const el=document.activeElement,s=getComputedStyle(el);return [el.getAttribute('aria-label')||el.innerText?.trim().slice(0,49)||el.tagName,s.outline,s.boxShadow,el.matches(':focus-visible')]})
async function save(p,button,file){
 const [d]=await Promise.all([p.waitForEvent('download'),button.click()])
 await d.saveAs(file)
 return d.suggestedFilename()
}
async function loadFile(p,button,file,phone){
 const [picker]=await Promise.all([p.waitForEvent('filechooser'),phone?button.tap():button.click()])
 await picker.setFiles(file)
 await p.waitForTimeout(200)
}
compare(dir,async({root,side,open,fixture})=>{
 const out=[], log=(step,value)=>{out.push({step,value});fs.writeFileSync(path.join(root,side+'-operations.json'),JSON.stringify(out,null,2)+'\n');console.log(side,step,JSON.stringify(value).slice(0,390))}
 const file=path.join(root,side+'-orders.json')
 const legacy=fixture('orders.json')
 legacy.orders[3].lines[0].collected=3
 const prior=await open('mobile',c=>c.addInitScript(data=>{if(!localStorage.getItem('crumb_pickup_v1'))localStorage.setItem('crumb_pickup_v1',JSON.stringify(data))},legacy))
 await prior.getByRole('searchbox').fill('104')
 log('legacy 3 buns previously collected on CR-104', [await dims(prior),await body(prior)])
 for(const mode of ['desktop','short']){
  let p=await open(mode),phone=mode==='short'
  const go=l=>phone?l.tap():l.click(), dialog=p.getByRole('dialog'),field=dialog.getByRole('textbox'),submit=dialog.getByRole('button').last()
  const pickup=btn(p,/^Pick up Cardamom bun.*103/i),edit=btn(p,/^Edit ordered.*Cardamom bun.*103/i),finish=btn(p,/^Collect .*103/i),undo=btn(p,/^Undo/i)
  const search=p.getByRole('searchbox')
  const filter=async label=>{if(await p.getByRole('combobox').count())await p.getByRole('combobox').selectOption({label});else await go(btn(p,new RegExp('^'+label+' ')).first())}
  const snap=async step=>{await p.waitForTimeout(85);log(mode+' '+step,{size:await dims(p),totals:await role(p,'region',/left to collect/i).innerText(),orders:(await p.getByRole('article').allInnerTexts()).map(t=>t.replace(/\s+/g,' ')),controls:await p.getByRole('search').ariaSnapshot(),feedback:await p.getByRole('status').allTextContents()})}
  const refresh=async()=>{await p.reload();await search.waitFor();await search.fill('103')}
  const change=async(value,bad=false)=>{
    await field.fill(value)
    if(phone)await go(submit);else await field.press('Enter')
    if(bad){await p.waitForTimeout(75);log(mode+' refused '+value,[await dialog.allInnerTexts(),await dims(p),await role(p,'article',/103/).allInnerTexts()])}
    else await dialog.waitFor({state:'hidden'})
  }
  if(phone){
   await loadFile(p,btn(p,/^Open/i),file,true)
   if(await dialog.count()){log('import dialog',await dialog.ariaSnapshot());await go(submit)}
   await snap('handoff')
   await search.tap();await search.fill('103');await filter('Outstanding')
   await go(pickup);log('short touch dialog',[await dialog.boundingBox(),await submit.boundingBox()]);await change('4',true);await change('1')
   await snap('one more bun')
   await refresh();await snap('reload after one more bun')
   await go(undo);await snap('undo receiving phone')
   await go(finish);await snap('collect rest on phone')
   await refresh();await go(undo);await snap('undo whole on phone after reload')
   continue
  }
  await snap('initial')
  await search.fill('Alex Chen');await filter('Outstanding');await snap('two names')
  await filter('Collected');await snap('name + collected')
  await filter('Outstanding');await search.fill('CR-103')
  for (let count=0;count<12;count++){
    await p.keyboard.press('Tab')
    if(await pickup.evaluate(el=>el===document.activeElement)){log('tab to pickup',await focus(p));break}
  }
  await p.keyboard.press('Enter')
  log('open with keyboard',await dialog.ariaSnapshot())
  await change('1.5',true);await change('5',true);await change('2')
  await snap('two buns')
  await go(edit);await change('1',true);await change('4.5',true);await change('5')
  await snap('increase ordered to five')
  await refresh();await snap('reload after quantity change')
  log('undo offered',await undo.allInnerTexts())
  if(await undo.count()&&await undo.isEnabled()){
    await go(undo);await snap('undo pickup should retain five ordered')
    await go(pickup);await change('2')
  }
  await go(finish);await snap('collect rest')
  await refresh();await go(undo);await snap('undo whole after reload')
  await search.fill('CR-103');await filter('Outstanding')
  await snap('before filtered download')
  log('download',await save(p,btn(p,/Download/i),file))
  const data=JSON.parse(fs.readFileSync(file,'utf8'))
  log('actual downloaded order list',data)
 }
}).catch(e=>{console.error(e.message);process.exitCode=1})
