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
 const out=[], log=(step,value)=>{out.push({step,value});fs.writeFileSync(path.join(root,side+'-operations.json'),JSON.stringify(out,null,2)+'\n');console.log(side,step,JSON.stringify(value))}
 const history=fixture('match.json'), file=path.join(root,side+'-match.json')
 for (const mode of ['desktop','short']){
  let p=await open(mode), phone=mode==='short'
  const action=l=>phone?l.tap():l.click(),undo=()=>action(btn(p,/undo/i))
  const snap=async step=>{await p.waitForTimeout(60);log(mode+' '+step,{status:await p.getByRole('status').allTextContents(),size:await dims(p),visible:await body(p)})}
  const point=n=>btn(p,/^Add/i).nth(n)
  const play=async seq=>{for(const name of seq){await action(point(name==='A'?0:1)); history.points.push(name)}}
  const refresh=async()=>{await p.reload();await btn(p,/^Edit.*Maya/i).waitFor()}
  await snap('start')
  if(phone){
   await loadFile(p,btn(p,/^Open/i),file,true)
   if(await p.getByRole('dialog').count()){
    log('phone open dialog',await p.getByRole('dialog').ariaSnapshot())
    await action(p.getByRole('dialog').getByRole('button').last())
   }
   await snap('opened actual download')
   await undo();await snap('undo match point on receiving phone')
   await play('B');await snap('score for opponent')
   await refresh();await snap('reload')
   await undo();await snap('undo after reload')
   await play('A');await snap('repeat final point')
   continue
  }
  for(let i=0;i<8;i++){
   await p.keyboard.press('Tab')
   const entry=await focus(p)
   if(await point(0).evaluate(el=>el===document.activeElement)){log('tab to point',entry);break}
  }
  await p.keyboard.press('Enter');history.points.push('A')
  await snap('keyboard 1-0')
  await play('B');await snap('service at 1-1')
  await play('AB'.repeat(9));await snap('deuce 10-10')
  await play('A');await snap('11-10')
  await play('B');await snap('11-11')
  await play('B');await snap('11-12')
  await play('B');await snap('game 2 after 11-13')
  for(const [i,name] of ['Maya Chén','Léo M.'].entries()){
   await btn(p,/^Edit/i).nth(i).click()
   await p.getByRole('textbox').fill(name)
   await p.keyboard.press('Enter')
   await p.getByRole('dialog').waitFor({state:'hidden'})
   history.players[i].name=name
  }
  await refresh();await snap('reload edits')
  await undo();history.points.pop();await snap('undo game point')
  await play('B');await play('A'.repeat(11));await snap('start game 3')
  await play('A'.repeat(11));await snap('match over')
  log('final buttons',await p.locator('main').ariaSnapshot())
  await refresh();await undo();history.points.pop();await snap('undo after match reload')
  await play('A')
  log('download',await save(p,btn(p,/Download/i),file))
  const actual=JSON.parse(fs.readFileSync(file,'utf8'))
  log('downloaded name, service, rally order and metadata', {observed:actual,expected:history})
 }
 const mobile=await open('mobile');await btn(mobile,/^Add/i).first().tap()
 log('390px point touch',[await dims(mobile),await body(mobile)])
}).catch(e=>{console.error(e.message);process.exitCode=1})
