const run = require('./browser.cjs')
run(async ({page,url})=>{
  await Promise.all([[390,844],[1366,880],[320,640],[768,1024],[880,700]].map(async ([width,height]) => {
    const p = await page(width,height)
    const shot = suffix => p.screenshot({path:'output/' + width + '-' + suffix + '.png',animations:'disabled'})
    await p.goto(url)
    if ([390,1366].includes(width)) await shot('start')
    await p.click('#sample')
    await p.waitForSelector('.row')
    await shot('desk')
    console.log(width, await p.evaluate(()=>({
      scrollWidth:document.documentElement.scrollWidth,client:document.documentElement.clientWidth,
      top: document.querySelector('.row').getBoundingClientRect().top,
      overflow:[...document.querySelectorAll('button,select,textarea,input,.row,.org,.name')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.id,e.textContent.slice(0,16)])
    })))
    if (width < 800) {
      await p.click('[data-id=p011] .person-open')
      await shot('edit')
      await p.click('#dismiss')
    }
    if (width===390) {
      await p.click('#files')
      await shot('menu')
      await p.click('#close-menu')
      await p.click('[data-status=waiting]')
      await p.click('[data-id=p011] .arrive')
      await shot('done')
    }
    await p.close()
  }))
}).catch(e=>{ console.error(e); process.exitCode = 1 })
