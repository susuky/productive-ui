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
const {execFileSync}=require('node:child_process'), {pathToFileURL}=require('node:url')
const decoder='/home/nvidia/ping/productive-ui/evidence/fourth-fixture-controls/trail-signs/jsqr/jsQR.js'
async function decode(page,buffer,mime='image/png',quarters=false){
 return page.evaluate(async({src,quarters})=>{
  const image=new Image();image.src=src;await image.decode()
  const w=image.naturalWidth,h=image.naturalHeight
  const cv=document.createElement('canvas'),ctx=cv.getContext('2d')
  cv.width=w;cv.height=h;ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.drawImage(image,0,0)
  const read=(x,y,w,h)=>{const p=ctx.getImageData(x,y,w,h);return jsQR(p.data,p.width,p.height)?.data??null}
  return {w,h,data:quarters?[[0,0],[1,0],[0,1],[1,1]].map(([x,y])=>read(x*w/2,y*h/2,w/2,h/2)):read(0,0,w,h)}
 },{src:'data:'+mime+';base64,'+buffer.toString('base64'),quarters})
}
async function printSheet(p,reader,log){
 const pdf=await p.pdf({format:'A4',preferCSSPageSize:true,printBackground:true})
 const run=(cmd,args)=>execFileSync(cmd,args,{input:pdf,maxBuffer:8000000})
 log('print page',run('pdfinfo',['-']).toString().split('\n').filter(t=>/^Pages:|^Page size:/.test(t)))
 log('print captions',run('pdftotext',['-layout','-','-']).toString())
 const words=run('pdftotext',['-bbox','-','-']).toString()
 log('printed caption height in points',Array.from(words.matchAll(/<word xMin="[^"]+" yMin="([^"]+)" xMax="[^"]+" yMax="([^"]+)">(Reed|Kingfisher|Otter|Frog)<\/word>/g),m=>[m[3],Number(m[2])-Number(m[1])]))
 const raster=run('pdftoppm',['-singlefile','-r','160','-png','-'])
 log('print raster quarter scans',await decode(reader,raster,'image/png',true))
}
compare(dir,async({browser,root,side,open,fixture})=>{
 const out=[], log=(step,value)=>{out.push({step,value});fs.writeFileSync(path.join(root,side+'-operations.json'),JSON.stringify(out,null,2)+'\n');if(/printed|phone|raster/.test(step))console.log(side,step,JSON.stringify(value).slice(0,740))}
 const saved=ext=>path.join(root,side+'-'+ext),expected=fixture('signs.json')
 const reader=await browser.newPage({offline:true})
 await reader.addScriptTag({path:decoder})
 try{
 const scan=async(p,step)=>{
  const codes=role(p,'img',/QR code for/i), pixels=[]
  for(const l of await codes.all())pixels.push(await decode(reader,await l.screenshot({animations:'disabled'})))
  log(step,{size:await dims(p),captions:await p.getByRole('heading',{level:2}).allTextContents(),pixels})
 }
 const caption='Otter bend · West',note='West bank, 3 m.\nCrème, élan & “rose”.'
 log('original expected',expected)
 for(const device of ['desktop','mobile','short']){
  const p=await open(device),desktop=device==='desktop'
  const go=l=>desktop?l.click():l.tap(),edit=btn(p,/^Edit T03/),dlg=p.getByRole('dialog'),cap=role(dlg,'textbox',/Caption/),payload=role(dlg,'textbox',/QR/),commit=btn(dlg,/Save/)
  log(device+' initial edit target',await edit.boundingBox())
  await scan(p,device+' initial')
  if(device==='mobile')continue
  if(desktop){
    for(let i=0;i<12;i++){
      await p.keyboard.press('Tab')
      if(await edit.evaluate(el=>el===document.activeElement)){log('keyboard focus',await focus(p));break}
    }
    await p.keyboard.press('Enter')
  }else await go(edit)
  log(device+' dialog',[await dlg.boundingBox(),await commit.boundingBox(),await dlg.ariaSnapshot()])
  await cap.fill('Draft')
  if(desktop)await p.keyboard.press('Escape');else await go(btn(dlg,/Cancel/))
  await go(edit);log(device+' after cancel',[await cap.inputValue(),await payload.inputValue()])
  await cap.fill('');await go(commit);log(device+' blank caption',await dlg.innerText())
  await cap.fill(caption);await payload.fill('');await go(commit);log(device+' blank qr',[await dlg.innerText(),await commit.boundingBox()])
  await go(btn(dlg,/Cancel/));await go(edit);log(device+' after rejected saves',[await cap.inputValue(),await payload.inputValue()])
  await cap.fill(caption);await payload.fill(note);await go(commit);await dlg.waitFor({state:'hidden'})
  await p.reload();await edit.waitFor()
  await scan(p,device+' saved and reloaded')
  if(!desktop){
    await go(btn(p,/Single/i))
    const singleText=role(p,'textbox',/^Text/)
    await singleText.tap()
    await singleText.fill('Écouter & watch')
    await role(p,'spinbutton',/^Scale/).fill('9')
    log('phone generator',[await dims(p),await decode(reader,await role(p,'img',/preview/i).screenshot())])
    await go(btn(p,/Trail signs/i));await edit.waitFor()
    await scan(p,'phone signs after generator')
    continue
  }
  await go(btn(p,/Single/i))
  const text=role(p,'textbox',/^Text/),preview=role(p,'img',/preview/i)
  await text.fill('Marsh test')
  log('generator live text',[(await body(p)).match(/QR Code version.*?bits = \d+/)?.[0],await decode(reader,await preview.screenshot())])
  await role(p,'radio',/Medium/).check()
  await p.getByRole('checkbox').uncheck()
  for(const [key,value] of [['Min',3],['Max',7],['Mask',2],['Border',5],['Scale',9]])await role(p,'spinbutton',new RegExp('^'+key)).fill(String(value))
  await role(p,'textbox',/Light color/).fill('#FEFDF2');await role(p,'textbox',/Dark color/).fill('#162523')
  await text.fill('Écouter & watch')
  log('custom generator',[await body(p),await dims(p),await decode(reader,await preview.screenshot())])
  for(const ext of ['png','svg']){
    if(ext==='svg')await role(p,'radio',/Vector/i).check()
    const f=saved('single.'+ext)
    const name=await save(p,role(p,'link',/Download/i),f)
    log(ext+' saved',[name,fs.statSync(f).size,await decode(reader,fs.readFileSync(f),ext==='png'?'image/png':'image/svg+xml')])
  }
  await go(btn(p,/Trail signs/i));await edit.waitFor()
  await scan(p,'signs after generator')
  const html=saved('signs.html')
  log('file download',await save(p,btn(p,/Download HTML/i),html))
  const offline=await open('desktop',null,pathToFileURL(html).href)
  log('open offline',await body(offline))
  await printSheet(offline,reader,log)
 }
 }finally{await reader.close()}
}).catch(e=>{console.error(e.message);process.exitCode=1})
