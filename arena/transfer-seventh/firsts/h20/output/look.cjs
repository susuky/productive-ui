const run=require('./run.cjs')
const label=process.argv[2]||'first'
run(async({page,url})=>{
 for(const w of [1440,390,320]){
 const p=await page(w);await p.goto(url);
 await p.waitForSelector('#regions article');
 async function shot(name){
  await p.waitForTimeout(280);await p.screenshot({path:'output/'+label+'-'+w+'-'+name+'.png'})
  console.log(w,name,await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight,window.scrollY]))
 }
 await shot('initial')
 const item=p.locator('article[data-id=R03] .row')
 if(w<500)await item.tap();else await item.click();
 await shot('selected')
 if(w<500)await p.locator('#edit').tap();else await p.locator('#edit').click();
 await shot('dialog')
 await p.context().close()
 }
})
