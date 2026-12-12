const {chromium}=require('playwright'), fs=require('fs')
;(async()=>{
  const b=await chromium.launch({headless:true})
  for(const [width,height] of [[1280,900],[320,568],[390,844],[768,800]]){
    const p=await b.newPage({viewport:{width,height}})
    p.on('pageerror',e=>console.log(e))
    await p.goto('file://'+process.cwd()+'/app/index.html')
    await p.screenshot({path:'work/screen'+width+'.png',fullPage:true})
    console.log(width,await p.evaluate(()=>[document.documentElement.scrollWidth,document.body.offsetHeight,Array.from(document.querySelectorAll('.board'),el=>[el.offsetWidth,el.offsetHeight])]))
    await p.close()
  }
  await b.close()
})()
