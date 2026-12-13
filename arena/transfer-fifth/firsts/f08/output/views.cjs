const run=require('./browser.cjs')
run(async open=>{
  for(const width of [1360,950,800,390,320]){
    const p=await open(width,900)
    const shot=async name=>{
      await p.screenshot({path:'output/'+name+'.png',fullPage:true,animations:'disabled'})
      console.log(name,await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight,Array.from(document.querySelectorAll('td,button,.latest,h2')).filter(n=>n.offsetWidth&&n.scrollWidth>n.offsetWidth+1).map(n=>[n.className,n.scrollWidth,n.offsetWidth,n.textContent.slice(0,30)])]))
    }
    await shot('log-'+width)
    if(width===320||width===1360){
      await p.locator('.high .usageLink').click()
      await shot('interval-'+width)
      await p.getByRole('button',{name:'Edit end reading'}).click()
      await shot('editor-'+width)
    }
    await p.close()
  }
})
