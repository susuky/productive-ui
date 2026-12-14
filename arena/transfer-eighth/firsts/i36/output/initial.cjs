require('./browser.cjs')(async({newPage,origin})=>{
 for(const [w,ext] of [[1440,'sqlite'],[390,"sqlite"],[320,'sql']]){
  const p=await newPage(w)
  await p.goto(origin+'/site/#fixtures/workshop.'+ext)
  await p.locator('table').first().waitFor()
  console.log(w,ext,await p.evaluate(()=>[innerWidth,innerHeight,document.body.innerText.slice(0,430)]))
  await p.screenshot({path:'output/initial-'+w+'.png'})
  await p.context().close()
 }
})
