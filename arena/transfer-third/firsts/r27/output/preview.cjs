const prefix=process.argv[2]||'first'
require('./with-browser.cjs')(async({page,fs})=>{
 for(const [w,h] of [[320,568],[390,844],[1366,768],[320,480],[1024,768]]){
 const p=await page(w,h)
 const report=[]
 async function frame(name){
  const rec={name,width:w,height:h,y:await p.evaluate(()=>scrollY)}
  for(const id of ['room','status','note','save','board','next','details','list'])rec[id]=await p.locator('#'+id).boundingBox()
  rec.statusValue=await p.locator('[name=status]:checked').getAttribute('value',{timeout:1000}).catch(()=>'none')
  rec.doc=await p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight])
  report.push(rec)
  await p.screenshot({path:'output/'+prefix+'-'+w+'x'+h+'-'+name+'.png'})
 }
 await frame('cold')
 await p.setInputFiles('#file','input/samples/evening-shift.json')
 await p.waitForFunction(()=>document.querySelector('#room').innerText.includes('交誼廳'))
 await frame('import')
 fs.writeFileSync('output/'+prefix+'-'+w+'x'+h+'.json',JSON.stringify(report,null,2))
 console.log(report.map(r=>[r.name,r.doc,r.room.y,r.save.y,r.board.height,r.statusValue]))
 await p.close()
 }
})
