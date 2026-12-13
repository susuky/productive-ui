require('./with-browser.cjs')(async({page,fs})=>{
 for(const [w,h] of [[320,568],[1300,768]]){
 const p=await page(w,h,'input')
 const report=[]
 async function frame(name){
  const rec={name,width:w,height:h,y:await p.evaluate(()=>scrollY)}
  for(const id of ['room','status','note','details button','list'])rec[id]=await p.locator('#'+id).boundingBox()
  report.push(rec)
  await p.screenshot({path:'output/original-'+w+'-'+name+'.png'})
 }
 await frame('cold')
 await p.setInputFiles('#file','input/samples/evening-shift.json')
 await p.waitForFunction(()=>document.querySelector('#room').innerText.includes('交誼廳'))
 await frame('import')
 await p.selectOption('#status','完成')
 await p.fill('#note','已補杯子')
 await p.click('#details button')
 await frame('save')
 await p.click('#undo')
 await frame('undo')
 await p.getByRole('button',{name:'選取 3F 301'}).click()
 await frame('continue')
 fs.writeFileSync('output/baseline-'+w+'.json',JSON.stringify(report,null,2))
 console.log(report.map(r=>[r.name,r.y,r.room.y,r['details button'].y]))
 await p.close()
 }
})
