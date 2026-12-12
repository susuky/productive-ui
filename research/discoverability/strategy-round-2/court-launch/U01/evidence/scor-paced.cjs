const fs=require('fs'), {chromium}=require('playwright')
;(async()=>{
const browser=await chromium.launch({headless:true,args:['--disable-gpu']})
try{
await Promise.all(['scor'].map(async id=>{
const ctx=await browser.newContext({viewport:{width:390,height:640},locale:'en-US',isMobile:true,hasTouch:true})
const page=await ctx.newPage(),url=require('./'+id+'.json').url
let data={id,url,when:new Date().toISOString(),viewport:'390x640',states:[]}
page.setDefaultTimeout(3800)
const capture=async name=>{
 let state={name,tail:(await page.locator('body').innerText()).slice(-350),text:(await page.locator('body').innerText()).slice(0,900),buttons:await page.locator('button:visible,[role=button]:visible').evaluateAll(els=>els.slice(0,24).map(e=>[e.id,e.className,e.innerText.slice(0,54),e.getAttribute('aria-label')]))}
 data.states.push(state)
 if(name=='start') console.log(id,state.buttons.length)
}
try{
await page.goto(url,{waitUntil:'domcontentloaded',timeout:16000})
if(id==='scor'){
 await page.getByText('Best of 3 · 11 points',{exact:true}).tap()
 await page.getByRole('button',{name:'Start match'}).tap()
}
if(id==='imageonline') await page.locator('#createBtn').tap()
await page.waitForTimeout(500)
await capture('start')
if(id!=='pop'){
 const pts=page.locator(id==='scor'?'button.plus1':'#plus1,#plus2')
 for (let i=0;i<22;i++){
  await pts.nth(i<20?i%2:0).tap()
  await page.waitForTimeout(480)
  if([0,1,19,20,21].includes(i))await capture('point '+(i+1))
 }
 await page.getByRole('button',{name:/Undo/}).tap()
 await capture('undo')
 console.log(id,data.states.slice(1).map(s=>s.text.split('Match in progress').pop().slice(0,220)))
}
}catch(e){data.error=e.message;console.log(id,data.error)}
fs.writeFileSync('evidence/'+id+'-paced.json',JSON.stringify(data,null,2))
await ctx.close()
}))
}finally{await browser.close()}
})()
