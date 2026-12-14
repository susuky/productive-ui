require('./browser.cjs')(async(create,url)=>{
 for(const [w,h] of [[1440,900],[390,640],[320,480]]){
  const p=await create(w,h)
  await p.goto(url)
  await p.waitForSelector('#stripes li',{timeout:3000})
  console.log(await p.evaluate(()=>[innerWidth,innerHeight,document.body.scrollWidth,document.body.scrollHeight]))
  await p.screenshot({path:'output/'+(process.argv[2]||'look')+w+'.jpg',quality:94})
  await p.context().close()
 }
})
