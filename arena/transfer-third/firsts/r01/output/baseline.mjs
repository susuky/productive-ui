import {run,sample,saved} from './harness.mjs'
await run(async({page,url})=>{
 for(const [width,height] of [[320,568],[1366,768]]){
  const p=await page(width,height)
  await p.goto(url+'input/')
  const inspect=async name=>{
    console.log(width,name,await p.evaluate(()=>[document.documentElement.scrollHeight,window.scrollY,...['#room','#note','[type=submit]'].map(q=>document.querySelector(q).getBoundingClientRect().top)]))
    await p.screenshot({path:'output/old-'+width+'-'+name+'.png'})
  }
  await inspect('cold')
  await p.locator('#file').setInputFiles(sample)
  await p.waitForFunction(()=>document.getElementById('room').textContent.includes('交誼廳'))
  await inspect('import')
  await p.locator('#note').fill('換班\n完成')
  await p.selectOption('#status','完成')
  await p.click('[type=submit]')
  await inspect('saved')
  console.log((await saved(p)).undo)
  await p.click('#undo')
  await p.getByRole('button',{name:'選取 3F 301'}).click()
  await inspect('next')
  await p.close()
 }
})
