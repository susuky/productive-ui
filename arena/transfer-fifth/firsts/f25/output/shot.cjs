const {start}=require('./common.cjs')
start(async (browser,url)=>{
 for(const width of [1320,390,320]){
 const p=await browser.newPage({viewport:{width,height:width===1320?862:width===390?800:520},hasTouch:width<700})
 p.on('pageerror',err=>console.error(err))
 await p.goto(url)
 await p.screenshot({path:'output/'+process.argv[2]+width+'.png'})
 await p.locator('.part').first().click({timeout:3000})
 await p.screenshot({path:'output/'+process.argv[2]+width+'edit.png'})
 await p.close()
 }
})
