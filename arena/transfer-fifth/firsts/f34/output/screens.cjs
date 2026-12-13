const run=require('./shared.cjs')
run(async (make,assert)=>{
  for(const width of [1366,390,320,768]){
    const {page:p,errors}=await make(width,850)
    await p.waitForTimeout(140)
    const data=await p.evaluate(()=>[innerWidth,document.body.scrollWidth,document.body.scrollHeight,document.getElementById('metrics').innerText,Array.from(document.querySelectorAll('input')).filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.value,e.scrollWidth,e.clientWidth])])
    console.log(width,data,errors)
    await p.screenshot({path:'output/view'+width+'.png',fullPage:true})
    if(width<400){
      await p.locator('[data-row="3"] input[data-key="upper"]').tap()
      await p.screenshot({path:'output/edit'+width+'.png'})
    }
    await p.close()
  }
})
