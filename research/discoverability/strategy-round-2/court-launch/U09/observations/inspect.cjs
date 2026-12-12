const {chromium}=require('playwright'),fs=require('fs')
const urls={brand:'https://play.google.com/store/apps/details?hl=en_CA&id=com.court.score',umit:'https://umitapp.com/online-table-tennis-scoreboard/',scor:'https://1scor.com/sports/table-tennis/score/',online:'https://susuky.github.io/productive-ui/apps/court-score/',work:'https://susuky.github.io/productive-ui/work/',source:'https://github.com/susuky/productive-ui/tree/main/docs/apps/court-score'}
;(async()=>{
 const b=await chromium.launch({headless:true,args:['--disable-gpu']})
 try{await Promise.all(Object.entries(urls).map(async ([name,url])=>{
 const p=await b.newPage({viewport:{width:390,height:640},hasTouch:true,isMobile:true,locale:'en-US'})
 const out={time:new Date(),url,device:'390x640 Chromium '+b.version(),locale:'en-US'}
 try{
 const r=await p.goto(url,{waitUntil:'domcontentloaded',timeout:16000})
 out.status=r.status();out.final=p.url();out.title=await p.title();await p.waitForTimeout(900)
 out.text=(await p.locator('body').innerText()).slice(0,4000)
 out.controls=await p.locator('button,input,select,a[href*="court-score"]').evaluateAll(xs=>xs.slice(0,45).map(e=>[e.localName,e.id,e.innerText.slice(0,30), e.href||e.title||e.getAttribute('aria-label')||e.value]))
 if(['umit','scor','online'].includes(name))await p.screenshot({path:'observations/'+name+'.png',timeout:4000})
 }catch(e){out.error=e.message}
 fs.writeFileSync('observations/'+name+'.json',JSON.stringify(out,null,2));console.log(name,out.status,out.error||out.title,out.text?.slice(0,350));if(['umit','scor'].includes(name)) console.log(out.controls)
 await p.close()
 }))}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
