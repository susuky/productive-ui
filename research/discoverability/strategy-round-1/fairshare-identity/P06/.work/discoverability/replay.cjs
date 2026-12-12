const {chromium}=require('playwright'), fs=require('node:fs'), assert=require('node:assert/strict')
const [url,stage]=process.argv.slice(2)
const out='.work/discoverability/', site='site/productive-ui/apps/fairshare/'
const result={url,stage,time:new Date().toISOString(),screens:[]}
async function replay(){
 const browser=await chromium.launch({headless:true,args:['--disable-gpu']})
 result.version=browser.version()
 try{
 for (const [width,height,js] of [[390,844,false],[1440,900,true],[390,844,true],[320,568,true]]){
 const p=await browser.newPage({viewport:{width,height},javaScriptEnabled:js,hasTouch:width<500})
 const r={width,height,js,errors:[]};result.screens.push(r)
 p.on('pageerror',e=>r.errors.push(String(e)))
 p.setDefaultTimeout(3200)
 const go=selector=>p.locator(selector).click(),fill=(selector,v)=>p.locator(selector).fill(v)
 const download=async (selector)=>{const [file]=await Promise.all([p.waitForEvent('download'),go(selector)]);return fs.readFileSync(await file.path(),'utf8')}
 const receipt=()=>p.evaluate(()=>({title:document.querySelector('#title').innerText,people:[...document.querySelectorAll('.person')].map(a=>a.textContent),gross:document.querySelector('#sum').innerText,discount:document.querySelector('#discount').innerText,net:document.querySelector('#net').innerText,match:document.querySelector('#match').innerText,check:document.querySelector('#check').innerText,csv:!document.querySelector('#export').disabled,overflow:document.documentElement.scrollWidth-innerWidth}))
 const response=await p.goto(url,{waitUntil:'networkidle'})
 r.http=response.status()
 r.landing=await p.evaluate(()=>({text:document.body.innerText,links:[...document.links].map(a=>a.getAttribute('href')),overflow:document.documentElement.scrollWidth-innerWidth,cta:document.querySelector('[data-create]').getBoundingClientRect().bottom,try:document.querySelector('[data-sample]').getBoundingClientRect().bottom}))
 await p.screenshot({path:out+stage+'-'+width+'-'+js+'.png',fullPage:true})
 if (stage==='after') await extra(p,r,go,download)
 if(!js){await p.close();continue}
 await go('#welcome [data-sample]');await p.waitForSelector('#work')
 r.sample=await receipt()
 assert.equal(r.sample.net,'$40.50')
 r.csv=await download('#export')
 assert.equal(r.csv,fs.readFileSync(site+'split.csv','utf8'))
 await go('#files')
 r.json=JSON.parse(await download('#backup'))
 assert.deepEqual(r.json.bill,JSON.parse(fs.readFileSync(site+'sample.json','utf8')))
 await go('#add');await fill('#dish','Service charge');await fill('#price','6');await go('#apply')
 r.mismatch=await receipt()
 assert(!r.mismatch.csv)
 await go('#match');await fill('#expected','46.50');await go('#apply')
 r.fee=await receipt()
 assert(r.fee.csv)
 r.feeCsv=await download('#export')
 await go('#discount');await p.selectOption('#kind','percent');await fill('#value','12.50');await go('#apply')
 r.percent=await receipt(); assert.equal(r.percent.net,'$43.31')
 await go('#undo');await go('#undo');await go('#undo')
 r.undone=await receipt()
 assert.deepEqual(r.sample,r.undone)
 await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
 await p.context().setOffline(true);await p.reload({waitUntil:'domcontentloaded'})
 r.offline=await receipt()
 assert.deepEqual(r.offline,r.sample)
 assert.deepEqual(r.errors,[])
 assert.equal(r.landing.overflow,0)
 assert.equal(r.sample.overflow,0)
 await p.close()
 }
 if(stage==='after'){result.created=[];for(const [w,h] of [[1440,900],[390,844],[320,568]]) result.created.push(await supplied(browser,w,h))}
 }finally{await browser.close();fs.writeFileSync(out+stage+'-replay.json',JSON.stringify(result,null,2))}
 console.log(result.screens.map(x=>[x.width,x.js,x.landing.overflow,x.landing.cta,x.landing.try,x.sample?.net,x.fee?.net]))
 console.log(result.screens[0].landing,result.screens[1].feeCsv)
}
replay().catch(e=>{console.error(e);process.exitCode=1})

async function extra(p,r,go,download){
 const owner=await p.locator('h1').innerText()
 assert(owner.includes('susuky'))
 await go('#example summary')
 r.example=await p.locator('#example').innerText()
 assert(r.example.includes('$15.88'))
 r.exampleOverflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
 assert.equal(r.exampleOverflow,0)
 await p.screenshot({path:out+stage+'-'+r.width+'-details.png',fullPage:true})
 for(const name of ['sample.json','split.csv','service.json','service.csv']){
   assert.equal(await download('.proof a[href="'+name+'"]'),fs.readFileSync(site+name,'utf8'))
 }
 r.links=await p.evaluate(()=>[...document.querySelectorAll('.proof a')].map(a=>a.getAttribute('href')))
 for (const h of r.links.filter(h=>!h.startsWith('https:'))){
   const resp=await p.request.get(url+h)
   assert.equal(resp.status(),200)
 }
 if(r.width===320){
  await p.evaluate(()=>document.documentElement.style.fontSize='200%')
  r.doubleFontOverflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  await p.evaluate(()=>document.documentElement.style.fontSize='')
 }
 await go('#example summary')
 if(!r.js)return
}
async function supplied(browser,width,height){
 const p=await browser.newPage({viewport:{width,height},hasTouch:width<500})
 p.setDefaultTimeout(3500)
 const go=s=>p.locator(s).click(), fill=(s,v)=>p.locator(s).fill(String(v))
 const outp={width,height,record:[]}
 const read=()=>p.evaluate(()=>({net:document.querySelector('#net').innerText,match:document.querySelector('#match').innerText,people:[...document.querySelectorAll('.person b')].map(a=>a.innerText),formula:document.querySelector('.breakdown small')?.innerText,over:document.documentElement.scrollWidth-innerWidth}))
 await p.goto(url)
 await go('[data-create]')
 await fill('#name','Sunday noodles');await fill('#expected','40.50');await go('#newDiner')
 for(const [i,n] of ['Jo','Ash','Kai'].entries())await p.locator('#names input').nth(i).fill(n)
 await go('#apply')
 const base=JSON.parse(fs.readFileSync(site+'sample.json','utf8'))
 for (const item of base.items){
  await go('#add');await fill('#dish',item.name);await fill('#price',item.amount/100)
  for (const [i,share] of item.shares.entries())await fill('#share'+i,share)
  await go('#apply')
 }
 outp.record.push(await read());assert(await p.locator('#export').isDisabled())
 await go('#discount');await fill('#value','3');await go('#apply')
 await go('#diners [data-person="0"]')
 const check=await read()
 assert.equal(check.formula,'$3.00 × $14.90 ÷ $43.50');assert.deepEqual(check.people,['$13.87','$12.88','$13.75']);outp.record.push(check)
 await go('#discount');await p.selectOption('#kind','percent');await fill('#value','12.50');await go('#apply')
 const pct=await read();assert.equal(pct.net,'$38.06');outp.record.push(pct);await go('#undo')
 await go('#files')
 p.once('dialog',d=>d.accept())
 const [chooser]=await Promise.all([p.waitForEvent('filechooser'),go('#content [data-import]')])
 await chooser.setFiles(site+'service.json')
 await p.waitForFunction(()=>document.querySelector('#net').innerText==='$46.50')
 const fee=await read();assert.equal(fee.formula,'$3.00 × $16.90 ÷ $49.50');assert.deepEqual(fee.people,['$15.88','$14.87','$15.75']);outp.record.push(fee)
 await p.screenshot({path:out+stage+'-'+width+'-fee.png',fullPage:true})
 const [file]=await Promise.all([p.waitForEvent('download'),go('#export')])
 assert.equal(fs.readFileSync(await file.path(),'utf8'),fs.readFileSync(site+'service.csv','utf8'))
 await go('[data-item="4"]')
 await fill('#share0',2);await fill('#share2',0);await go('#apply')
 const weighted=await read();outp.record.push(weighted);assert.equal(weighted.formula,'$3.00 × $18.90 ÷ $49.50');assert.equal(weighted.net,'$46.50')
 await go('#undo');await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
 await p.context().setOffline(true);await p.reload()
 assert.deepEqual(await read(),fee)
 outp.offlineFiles=await p.evaluate(async()=>Promise.all(['sample.json','split.csv','service.json','service.csv','evidence.md','model.js'].map(async h=>[h,(await fetch(h)).status])))
 assert(outp.offlineFiles.every(([key,status])=>status===200))
 assert(outp.record.every(x=>x.over===0))
 await p.close()
 return outp
}

