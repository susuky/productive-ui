const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright')
const root=path.resolve(__dirname,'..'),out=path.resolve(__dirname,process.argv[2]||'svg-full')
const map=JSON.parse(fs.readFileSync(path.join(root,'identity-reveal.json'))).filter(x=>x.task==='svg'&&x.repetition===3).sort((a,b)=>a.repetition-b.repetition||a.position-b.position)
const entries=[{alias:'original',id:'original'},...map]
const ask=process.argv.slice(3)
const put=(f,d)=>fs.writeFileSync(f,JSON.stringify(d,null,2)+'\n')
const types={'.woff2':'font/woff2','.ttf':'font/ttf','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.html':'text/html; charset=utf-8','.ico':'image/x-icon','.json':'application/json'}
const time=()=>new Date().toISOString()
const server=http.createServer((req,res)=>{
 const [,alias,...parts]=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).split('/')
 const item=entries.find(x=>x.alias===alias)
 if(item){const folder=item.alias==='original'?path.join(root,'inputs/svg/inputs/asciiflow-original-site'):path.join(root,'firsts',item.id,'site')
 const file=path.resolve(folder,...parts)
 if(file.startsWith(folder+'/')&&fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);return}}
 res.writeHead(404);res.end()
})
let browser,origin
async function replay(item) {
 const alias=item.alias,dir=path.join(out,alias)
 fs.mkdirSync(dir)
 const context=await browser.newContext({viewport:{width:1440,height:900},locale:'en-US',deviceScaleFactor:1,hasTouch:false,isMobile:false,serviceWorkers:'block',permissions:['clipboard-read','clipboard-write']})
 await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort())
 const page=await context.newPage();page.setDefaultTimeout(1800)
 const result={alias,id:item.id,startUTC:time(),steps:[],browser:browser.version(),origin}
 const record=(...x)=>{result.steps.push([time(),...x])}
 const key=async k=>{await page.keyboard.press(k);record('key',k)}
 const wait=n=>page.waitForTimeout(n)
 const focus=()=>page.evaluate(()=>[document.activeElement.tagName,document.activeElement.innerText?.slice(0,50)])
 const shot=async n=>{await page.screenshot({path:path.join(dir,n+'.png')});record('screenshot',n)}
 const btn=n=>page.getByRole('button',{name:n,exact:typeof n==='string'}).first()
 const activate=async(loc,command='Enter')=>{
   const n=String(loc);if(!await loc.isVisible())throw Error('Not visible '+n)
   let tabs=0
   while(!await loc.evaluate(e=>e===document.activeElement)){if(++tabs>46)throw Error('Tab cycle '+n);await page.keyboard.press('Tab')}
   record('activate',await loc.ariaSnapshot(),tabs)
   await key(command);await wait(160)
 }
 const button=async n=>activate(btn(n))
 const drag=async(x,y,u,v)=>{record('drag',x,y,u,v);await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(u,v,{steps:8});await page.mouse.up();await wait(200)}
 const place=async(y,s)=>{record('place',80,y,s);await page.mouse.click(80,y);await wait(140);await page.keyboard.type(s,{delay:45});await key('Enter');await wait(260)}
 const read=async n=>{
   await button('export')
   let pre=page.locator('pre:visible').first()
   if(!await pre.isVisible())await button(/^(preview text|text preview|\[preview\])$/i)
   if(!await pre.isVisible())pre=page.getByTestId('export-text')
   if(!await pre.isVisible())throw Error('Text preview missing '+n)
   const v=await pre.innerText();fs.writeFileSync(path.join(dir,n+'.txt'),v)
   record('text',n,v.split('\n').length, v.includes('A&B <C>'),v.includes('X7'))
   await button('export');record('closed',n,await focus())
   return v
 }

 const opt=async(index,name,trigger)=>{
   const picker=page.getByRole('combobox').nth(index)
   if(await picker.isVisible()){
     await activate(picker,'Space');await key('Home')
     for(let i=0;i<(index?4:1);i++)await key('ArrowDown')
     await key('Enter');await wait(350)
   }else{
     await button(trigger)
     const menu=page.getByRole('menuitemradio',{name,exact:true}).first()
     if(await menu.isVisible()){
       for(let i=0;i<16;i++){
         if(await menu.evaluate(el=>el===document.activeElement)){await key('Enter');await wait(250);return}
         await key('ArrowDown');await wait(50)
       }
       throw Error('Radio failed '+name)
     }else await button(new RegExp(name.replace('#','[#]')+'$','i'))
   }
 }
 const pre=()=>page.locator('pre:visible').first()
 const preview=async(label,copy=false)=>{
   if(!await pre().isVisible()){
    if(await btn('Text export').isVisible())await button('Text export')
    else if(await btn('1:1').isVisible()&&await btn('SVG preview').isVisible())await activate(page.getByRole('button',{name:'text',exact:true}).last())
    if(!await pre().isVisible())await button(/^(preview text|text preview|\[preview\])$/i)
   }
   const v=await pre().innerText();fs.writeFileSync(path.join(dir,label+'.txt'),v);record('preview',label,v.split('\n').length,v.split('\n')[4])
   if(copy){
    await button(/copy.*(text|clipboard)/i);await wait(250)
    const clip=await page.evaluate(()=>navigator.clipboard.readText());fs.writeFileSync(path.join(dir,label+'-clipboard.txt'),clip);record('clipboard',label,v===clip)
   }
   if(alias!=='original'){
     if(!await page.getByRole('img').first().isVisible())await button(/^(?:\[?preview svg\]?|svg preview)$/i)
     await wait(950)
     const rows=await page.locator('svg:visible text:visible').allTextContents()
     put(path.join(dir,label+'-visible.json'),rows)
     const link=page.getByRole('link',{name:/download/i}).first()
     const download=page.waitForEvent('download',{timeout:4000}).catch(()=>null)
     if(await link.isVisible())await activate(link);else await button(/download/i)
     const item=await download
     if(!item)throw Error('Download missing '+label)
     record('download',label,item.suggestedFilename());await item.saveAs(path.join(dir,label+'.svg'))
   }
   return v
 }
 const closeExport=async()=>{await button('export');record('closed',await focus())}
 const altMark=async label=>{
    record('before Alt',await focus());await page.keyboard.down('Alt');await wait(200)
    record('hint',await page.getByRole('button').allInnerTexts());await shot(label+'-alt')
    await key('6');await page.keyboard.up('Alt');await wait(180);await shot(label+'-before-click')
    await place(256,'X7');await button('export')
    const v=await preview(label);await closeExport();return v
 }
 try {
  await page.goto(origin+'/'+alias+'/index.html');await wait(3550)
  result.viewport=await page.evaluate(()=>[innerWidth,innerHeight,visualViewport.scale])
  await button('files');await button('[new drawing]');await key('Control+a');await page.keyboard.type('Desk');record('name','Desk');await key('Enter');await wait(500)
  if(await btn('[new drawing]').isVisible())await button('files')
  await button('box');await drag(60,160,250,300);await button('text');await place(210,'A&B <C>');await button('arrow');await drag(100,330,220,380)
  const before=await read('S01');result.initial=before.includes('A&B <C>')&&before.split('\n').length===11&&before.includes('►')
  if(!result.initial)throw Error('Initial drawing differs')
  await key('Control+z');await wait(250);const undone=await read('S02-first')
  result.directUndo=undone.split('\n').length===7&&undone.includes('A&B <C>')
  if(!result.directUndo){await button(/^\[?undo\]?$/i);result.toolbarUndo=(await read('S02-toolbar')).split('\n').length===7}
  await key('Control+Shift+z');await wait(260);result.directRedo=await read('S02-redo')===before
  if(!result.directRedo){await button(/^\[?redo\]?$/i);result.toolbarRedo=await read('S02-toolbar-redo')===before}

  await button('export');await preview('S03-extended',true)
  await opt(0,'basic',/character(?:s| set):? extended|^extended/i);await opt(1,'# hash',/wrap:? none|^none/i)
  const reference=await preview('S08-basic',true)
  if(!reference.startsWith('# +')||reference.includes('X7'))throw Error('basic/hash not active')
  await closeExport()
  const first=await altMark('S10-first')
  result.directAlt6=first.includes('X7');result.firstLine5=first.split('\n')[4]
  if(!result.directAlt6){
    await button(/^\[?undo\]?$/i);result.unintendedRestored=await read('S10-recovered')===reference
    await key('Tab');const next=await altMark('S10-tab');result.tabAlt6=next.includes('X7')
  }
  await button('select');await page.mouse.click(355,512);record('canvas',355,512)
  await key('Control+z');await wait(250);await button('export')
  result.finalMatchesBasic=await preview('S10-restored')===reference;await closeExport()
 }catch(e){result.interruption=String(e);result.visibleControls=await page.locator('body').ariaSnapshot();await shot('interruption')}
 finally{result.endUTC=time();put(path.join(dir,'observed.json'),result);await context.close()}
 const {steps,visibleControls,...summary}=result;console.log(JSON.stringify(summary));return summary
}
async function main(){
 fs.mkdirSync(out)
 await new Promise(r=>server.listen(0,'127.0.0.1',r));origin='http://127.0.0.1:'+server.address().port
 browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
 const summaries=[]
 for(const x of entries)if(!ask.length||ask.includes(x.alias)){summaries.push(await replay(x));put(path.join(out,'outcomes.json'),summaries)}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();await new Promise(r=>server.close(r));console.log('Closed',time())})
