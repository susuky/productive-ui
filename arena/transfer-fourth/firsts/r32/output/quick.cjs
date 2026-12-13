const path = require('node:path')
require('./harness.cjs')(async({newPage,url,snap,assert,fs,sample})=>{
 const results=[]
 const pass=s=>{results.push(s);fs.writeFileSync('output/results.json',JSON.stringify(results,null,2));console.log('PASS',s)}
 const file=async(p,f)=>{
  const [pick]=await Promise.all([p.waitForEvent('filechooser'),p.click('#import')]);await pick.setFiles(f)
 }
 const download=async(p,kind,stem)=>{
   await p.click('#export')
   const [out]=await Promise.all([p.waitForEvent('download'),p.click('#'+kind)])
   const f='output/'+stem+'.'+kind
   await out.saveAs(f)
   const d=fs.readFileSync(f,'utf8')
   return kind==='json'?JSON.parse(d):d
 }
 const clickAt=async(p,x,y,touch=false)=>{
    const pt=await p.evaluate(([x,y])=>{
      const v=venueMap.latLngToContainerPoint([y,x]),m=venueMap.getContainer().getBoundingClientRect()
      return [m.left+v.x,m.top+v.y]
    },[x,y])
    if(touch)await p.touchscreen.tap(...pt);else await p.mouse.click(...pt)
 }
 const m=await newPage(320,568);await m.goto(url)
 await m.tap('#sample');await m.waitForSelector('#editor')
 await m.tap('#home')
 await m.locator('.pin[data-id="stand-a"]').tap();assert.equal(await m.inputValue('#note'),sample.points[2].note)
 await m.locator('.pin[data-id="stand-b"]').tap();assert.equal(await m.inputValue('#note'),sample.points[3].note)
 await m.tap('#close');await m.locator('.open').nth(0).tap();assert.equal(await m.inputValue('#note'),sample.points[0].note)
 await m.fill('#x','0');await m.fill('#y','600');await m.tap('#locate');await snap(m,'edge')

 for (let i=0;i<4;i++){
 await m.waitForTimeout(200)
 console.log(i,await m.evaluate(()=>({center:venueMap.getCenter(),zoom:venueMap.getZoom(),pin:document.querySelector('.pin.selected').className,rect:document.querySelector('.pin.selected').getBoundingClientRect().x})))
 }
 await snap(m,'quick')
})
