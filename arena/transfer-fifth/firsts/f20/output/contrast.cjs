const work=require('./env.cjs')
const assert=require('node:assert/strict')
work(async open=>{
 for(const width of [320,390,1240]) {
  const p=await open(width,800)
  const results=await p.evaluate(()=>{
    function luminance(color) {
      return color.match(/\d+/g).slice(0,3).map(n=>n/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((sum,x,i)=>sum+x*[.2126,.7152,.0722][i],0)
    }
    return [...document.querySelectorAll('.caption')].filter(e=>e.offsetWidth).map(e=>{
      const {color,backgroundColor}=getComputedStyle(e)
      const {left,top,width,height}=e.getBoundingClientRect()
      return [e.textContent,((luminance(color)+.05)/(luminance(backgroundColor)+.05)).toFixed(1),document.elementFromPoint(left+width/2,top+height/2)===e]
    })
  })
  console.log(width,JSON.stringify(results))
  assert(results.every(([name,ratio,top])=>Number(ratio)>4.5&&top))
  await p.context().setOffline(true)
  await p.locator('.edit').first().click()
  await p.fill('#total','8528.555')
  await p.click('#entry .primary')
  await p.context().setOffline(false)
  await p.reload()
  assert.equal(await p.locator('.inspect b').first().innerText(),'9.135')
  console.log('offline edit and reload pass')
 }
})
