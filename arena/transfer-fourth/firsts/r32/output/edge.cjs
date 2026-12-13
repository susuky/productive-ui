require('./harness.cjs')(async({newPage,url,snap,assert})=>{
 const m=await newPage(320,568);await m.goto(url)
 const stage=async name=>{
   await m.waitForTimeout(320)
   console.log(name,await m.evaluate(()=>({c:venueMap.getCenter(),z:venueMap.getZoom(),pin:document.querySelector('.pin.selected')?.className,bounds:document.querySelector('.pin.selected')?.getBoundingClientRect(),title:document.querySelector('.pin.selected')?.title, stored:JSON.parse(localStorage.getItem(localStorage.key(0))).round.points[0]})))}
 await m.tap('#sample');await m.waitForSelector('#editor')
 await m.tap('#home');await m.tap('#close');await m.locator('.open').nth(0).tap()
 await stage('start')
 await m.fill('#x','0');await m.fill('#y','600');await stage('edit')
 await m.tap('#locate');await stage('focus');await snap(m,'edge2')
})
