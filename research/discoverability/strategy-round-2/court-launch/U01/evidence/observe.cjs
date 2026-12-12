const {chromium}=require('playwright'),fs=require('fs')
const questions=["table tennis scoreboard online phone deuce serve","Court Score table tennis scorekeeper","table tennis scoreboard offline save match continue on another phone"];
const subjects = {
  phone:'http://127.0.0.1:45687/productive-ui/apps/court-score/',
  nojs:'http://127.0.0.1:45687/productive-ui/apps/court-score/',
  pop:'https://tools.shinblog-life.com/scoreboard/en/table-tennis/',
  imageonline:'https://imageonline.io/table-tennis-scoreboard/',
  scor:'https://1scor.com/sports/table-tennis/score/',
  category:'https://www.google.com/search?hl=en&gl=us&q='+encodeURIComponent(questions[0]),
  brand:'https://www.google.com/search?hl=en&gl=us&q='+encodeURIComponent(questions[1]),
  handoff:'https://www.google.com/search?hl=en&gl=us&q='+encodeURIComponent(questions[2])
}
;(async()=>{
const browser=await chromium.launch({headless:true,args:['--disable-gpu']})
try{
await Promise.all(Object.entries(subjects).map(async ([id,url])=>{
const ctx=await browser.newContext({viewport:{width:390,height:640},locale:'en-US',isMobile:true,hasTouch:true,javaScriptEnabled:id!=='nojs'})
const page=await ctx.newPage()
let data={id,url,when:new Date().toISOString(),locale:'en-US',width:390,height:640,userAgent:await page.evaluate(()=>navigator.userAgent)}
try{
const resp=await page.goto(url,{waitUntil:'domcontentloaded',timeout:14000})
data.status=resp.status()
await page.waitForTimeout(1200)
data.final=page.url()
data.title=await page.title()
data.body=await page.locator('body').innerText({timeout:4000})
data.layout=await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight])
data.controls=await page.locator('button,input,select').evaluateAll(els=>els.filter(e=>e.getClientRects().length).map(e=>[e.id,e.className,e.textContent.trim().slice(0,60),e.getAttribute('aria-label')]))
data.organic=await page.locator('a:has(h3)').evaluateAll(els=>els.map(e=>[e.innerText,e.href]))
await page.screenshot({path:'evidence/'+id+'.jpg',type:'jpeg',quality:80,timeout:3000})
}catch(e){data.error=e.message}
console.log(id,data.status,data.title,data.error||'',data.body?.slice(0,370),data.controls?.slice(0,14))
fs.writeFileSync('evidence/'+id+'.json',JSON.stringify(data,null,2))
await ctx.close()
}))
}finally{await browser.close()}
})()
