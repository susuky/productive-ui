const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{const browser=await chromium.launch({headless:true,args:['--disable-gpu']})
try {await Promise.all(['scor'].map(async k=>{
 const page=await browser.newPage({viewport:{width:390,height:640},isMobile:true,hasTouch:true,locale:'en-US'})
 page.setDefaultTimeout(4500)
 const log={time:new Date(),url:require('./'+k+'.json').url,steps:[]}
 async function capture(step){const text=(await page.locator('body').innerText()).slice(0,1300); log.steps.push({step,text}); console.log(k,step,text.slice(0,820))}
 try{
 await page.goto(log.url,{waitUntil:'domcontentloaded',timeout:13000})
 if(k==='scor'){
 await page.getByText('Best of 3 · 11 points',{exact:true}).first().tap()
 await page.locator('#fs-n0').fill('Maya Chen'); await page.locator('#fs-n2').fill('Léo Martins');await page.locator('#fs-n2').blur()
 await capture('setup')
 await page.getByRole('button',{name:/Léo|^Player 2$/}).first().tap()
 await page.getByRole('button',{name:'Start match'}).tap()
 await capture('start')

 async function score(step){
 const panel=await page.locator('[data-a="rally"]').first().evaluate(e=>e.closest('[role="dialog"]')?.innerText || e.parentElement.parentElement.parentElement.parentElement.innerText)
 const actions=await page.locator('button:visible').allTextContents()
 log.steps.push({step,panel,actions});console.log(step,panel.slice(-440),actions)}
 await score('initial')
 for(const side of 'AB'.repeat(10)){await page.waitForTimeout(700);await page.locator('button[data-a="rally"]').nth(side==='A'?0:1).tap()}
 await page.waitForTimeout(700);await score('deuce')
 for(const step of ['11–10','12–10']){await page.locator('button[data-a="rally"]').first().tap();await page.waitForTimeout(900);await score(step)}
 await page.locator('button[data-a="rallyUndo"]').tap();await score('undo')
 await page.screenshot({path:'observations/scor-paced.png'})
 await page.reload({waitUntil:'domcontentloaded'});await capture('reload');await page.getByRole('button',{name:'Carry on scoring'}).tap();await score('resume')
  }else{
 await page.getByLabel('First player name',{exact:true}).fill('Maya Chen');await page.getByLabel('Second player name',{exact:true}).fill('Léo Martins')
 await page.getByLabel('Player who serves first',{exact:true}).selectOption({index:1})
 await capture('start')
 for(const side of 'AB'.repeat(10)) await page.locator('button[aria-label^="Add one point"]').nth(side==='A'?0:2).tap()
 await capture('deuce')
 for(const label of ['11–10','12–10']){await page.locator('button[aria-label^="Add one point"]').nth(0).tap();await capture(label)}
 await page.getByRole('button',{name:/Undo/i}).tap();await capture('undo')
 }
 }catch(e){log.error=e.message;console.log(k,log.error)}
 fs.writeFileSync('observations/'+k+'-paced.json',JSON.stringify(log,null,2))
 await page.close()
 }))}finally{await browser.close()}
})()
