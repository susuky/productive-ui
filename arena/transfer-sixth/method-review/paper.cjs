const {run}=require('./common.cjs')
const fs=require('node:fs')
run('label-sheet',async({dir,p,click,save,url,w,h,open,log,mobile})=>{
 const loc=s=>p.locator(s)
 const field=(s,val)=>loc('input[name='+s+']').fill(''+val)
 const select=id=>click(loc('#paper [data-id="'+id+'"]'))
 const state=async()=>p.evaluate(()=>({
   page:document.querySelector('#pages [aria-pressed=true]').innerText,
   text:document.querySelector('input[name=text]').value,number:document.querySelector('#number').textContent,
   status:document.querySelector('#status').textContent,
   selected:document.querySelector('#warning').textContent,
   x:document.querySelector('input[name=x]').value,
   rotation:document.querySelector('input[name=rotation]').value,
   innerWidth,innerHeight,scale:visualViewport.scale,
   scrollWidth:document.documentElement.scrollWidth,
   flags:Array.from(document.querySelectorAll('#list button[title]'),b=>b.title)
 }))
 const page=name=>click(p.getByRole('button',{name,exact:true}))
 async function exportJSON(name){await click(loc('summary'));await save(loc('#export'),name+'.json')}
 async function ingest(client,mobile,src){
   const activate=async s=>mobile?client.locator(s).tap():client.locator(s).click()
   await activate('summary');const [chooser]=await Promise.all([client.waitForEvent('filechooser'),activate('#import')]);await chooser.setFiles(src)
   await client.getByText('Night studio, 北場',{exact:true}).waitFor()
 }
 await p.goto(url);await loc('#paper [data-id="studio-20"]').waitFor()
 log.original=await state()
 await p.screenshot({path:dir+'/sample.png'})
 await page('Spare');await select('staff');await field('text','North Desk '+w);await click(loc('#save'))
 const old=await p.context().newPage();await old.goto(url);await old.locator('#paper [data-id="staff"]').waitFor({timeout:3500})
 log.reopened={text:await old.locator('#text').inputValue(),page:await old.locator('#pages [aria-pressed=true]').innerText()}
 await old.close();await p.reload();await loc('#paper [data-id="staff"]').waitFor()
 log.resumed=await state();await exportJSON('old-current')
 await ingest(p,mobile,'../private/label-project.json')
 log.initial=await state();await p.screenshot({path:dir+'/imported.png'})
 await select('ticket-b');await field('x',90);log.afterMove=await state()
 await exportJSON('afterMove')
 await select('angle-b');await field('rotation',35);await field('width',44.5);await field('height',23.25)
 await loc('input[name=height]').press('Tab')
 log.shape=await state();log.tab=await p.evaluate(()=>document.activeElement.name)
 await field('text','North stage');await click(loc('#undo'));log.undo=await state()
 await click(loc('#save'));await p.reload();await loc('#paper [data-id="angle-b"]').waitFor()
 log.resumeCustom=await state();await exportJSON('afterShape')
 const receiver=await open(w,h);await receiver.goto(url);await receiver.locator('#paper [data-id="studio-20"]').waitFor()
 await ingest(receiver,mobile,dir+'/afterShape.json')
 log.receiver={selected:await receiver.locator('#text').inputValue(),page:await receiver.locator('#pages [aria-pressed=true]').innerText()}
 await receiver.context().close()
 log.print=[]
 const opts={format:'A4',preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false,scale:1,margin:{top:'0mm',bottom:'0mm',left:'0mm',right:'0mm'}}
 for(const side of ['Front','Back']){
   if(side==='Back'){
     p=await p.context().newPage();p.setDefaultTimeout(4800)
     await p.goto(url);await loc('#paper [data-id="angle-b"]').waitFor();await page('Back')
   }
   const [svg]=await Promise.all([p.waitForEvent('download'),click(loc('#download'))]);await svg.saveAs(dir+'/'+side+'.svg')
   const before=()=>p.evaluate(()=>({count:document.querySelectorAll('#output svg > g').length,contents:document.querySelector('#output').innerText}))
   const beforeClick=await before()
   await p.evaluate(()=>{for(const name of ['beforeprint','afterprint'])window.addEventListener(name,()=>console.info(name,document.querySelectorAll('#output svg > g').length))})
   let events=[]
   const listen=msg=>events.push(msg.text())
   p.on('console',listen)
   await click(loc('#print'))
   const afterClick=await before()
   const clone=await p.context().newPage();await clone.goto(url);await clone.locator('#paper [data-id="angle-b"]').waitFor({timeout:3500})
   if(side==='Back') {
     const go=clone.getByRole('button',{name:side,exact:true});if(mobile)await go.tap();else await go.click()
   }
   const clonePage=await clone.locator('#pages [aria-pressed=true]').innerText()
   await clone.pdf({...opts,path:dir+'/'+side+'.pdf'})
   await clone.close()
   p.off('console',listen)
   log.print.push({side,beforeClick,afterClick,events,clonePage,originalAfterPdf:await before()})
 }
})
