const env=require('./env.cjs')
env('input/product',async(url,newPage,dims)=>{
 for(let i=0;i<3;i++){
  const page=await newPage(dims[i])
  const fixture=i===1?'workshop.sql':'workshop.sqlite'
  await page.goto(url+'#fixtures/'+fixture)
  await page.waitForSelector('#result table')
  console.log(fixture,await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,editor.innerText,status?.innerText,document.querySelector('#result').innerText]))
  await page.screenshot({path:'output/before-'+dims[i][0]+'.png'})
  if(i===0){
   await page.keyboard.press('Control+a')
   await page.keyboard.insertText('select count(*) from confirmed_roster')
   await page.keyboard.press('Control+Enter')
   console.log('Ctrl+Enter',await page.locator('#result').innerText())
   await page.keyboard.press('Control+/')
   console.log('Ctrl+/',await page.locator('#result').innerText())
  }
  await page.context().close()
 }
})
