const run=require('./browser.cjs')
const assert=require('node:assert/strict')
const times=['2024-12-01T20:33','2025-11-30T21:29','2025-11-30T21:30','2025-11-30T21:31','2025-11-30T21:33','2025-11-30T21:34','2025-11-30T21:35']
const meterId='APARTMENT_111_aaaaaa'
const data={
  meters:[{id:meterId,name:'Garden studio / upstairs'}],
  readings:[90000,90000.001,94444,95000.001,96000.008,96000.008,1].map((kWh,i)=>({
    id:'x'+i,at:times[i],meterId,kWh,note:i===6?'A "late" reading, verify details.\n電表紀錄 1234567890123456789012345678901234567':''
  }))
}
run(async open=>{
  let bad=0
  const p=await open(320,680)
  await p.evaluate(d=>localStorage.setItem('meter-log-v1',JSON.stringify(d)),data)
  await p.reload()
  for(const width of [320,390,500,680,791,820,960,1076,1440]){
    await p.setViewportSize({width,height:680})
    await p.evaluate(()=>window.scrollTo(0,0))
    const check=async name=>{
      const over=await p.evaluate(()=>{
        const list=[...document.querySelectorAll('td, button, #summary, .bar > span, #metric, .tools, .historyTools, dialog[open],.latest,.chartTitle, .switch, .badge')]
        const errors=list.filter(el=>el.offsetWidth>0 && (el.scrollWidth>el.offsetWidth+1||el.getBoundingClientRect().right>window.innerWidth+1||el.getBoundingClientRect().left< -1)).map(el=>[el.tagName,el.id||el.className,el.scrollWidth,el.offsetWidth,el.textContent.slice(0,32)])
        const values=Array.from(document.querySelectorAll('.value')).map(el=>el.getBoundingClientRect())
        for(let i=1;i<values.length;i++)if(values[i-1].right>=values[i].left&&Math.abs(values[i-1].y-values[i].y)<16)errors.push('bar overlap')
        if(document.body.scrollWidth>innerWidth)errors.push('page overflow')
        return errors
      })
      if(over.length)bad++
      console.log(name,JSON.stringify(over))
    }
    await check('list-'+width)
    if([320,390,820,1440].includes(width))await p.screenshot({path:'output/stress-'+width+'.png',fullPage:true})
    if(width===320||width===390){
      await p.tap('tr.drop .usageLink')
      await check('details-'+width)
      await p.getByRole('button',{name:'Edit start reading'}).tap()
      await check('form-'+width)
      await p.tap('#cancel')
    }
  }
  assert.equal(bad,0)
})
