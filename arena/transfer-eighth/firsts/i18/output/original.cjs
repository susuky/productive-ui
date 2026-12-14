const run=require('./harness.cjs')
run('input/product',async({open,url})=>{
 for(const [w,h,file] of [[1440,900,'workshop.sqlite'],[320,480,'workshop.sql']]){
   const page=await open(w,h)
   await page.goto(url+'#fixtures/'+file)
   await page.waitForSelector('#result tbody tr')
   console.log(new Date().toISOString(),file,await page.evaluate(()=>[innerWidth,innerHeight,document.querySelector('#editor').innerText,document.querySelector('#status').innerText,document.querySelector('#toolbar').getBoundingClientRect().width]))
   await page.screenshot({path:'output/original-'+w+'.png'})
   await page.locator('#editor').fill('select count(*) from confirmed_roster;')
   if(w>500)await page.keyboard.press('Control+Enter');else await page.tap('#execute')
   console.log(await page.innerText('#result'))
   if(w>500){
     await page.keyboard.press('Control+/')
     console.log(await page.innerText('#result'))
     await page.getByRole('button',{name:'people'}).click()
     console.log(await page.innerText('#result'))
     await page.locator('#toolbar input').setInputFiles('input/fixtures/workshop.sql')
     await page.waitForFunction(()=>document.querySelector('#db-name').innerText==='workshop.sql')
     console.log('native SQL file',await page.innerText('#status'))
     await page.click('a[href="settings.html"]')
     console.log('settings',await page.title())
   }
 }
})
