const run=require('./session.cjs')
const fs=require('node:fs')
const tag=process.argv[2] || 'v1'
run(async(browser,site)=>{
  for (const width of [1280,390,320,768]) {
    const p=await browser.newPage({viewport:{width,height:width===320?568:width===390?820:880},hasTouch:width<=390})
    p.setDefaultTimeout(2500)
    p.on('pageerror',e=>console.error(e))
    await p.goto(site)
    console.log(width,await p.evaluate(()=>[document.documentElement.scrollWidth,document.body.scrollHeight,document.querySelectorAll('#entries tr').length]))
    await p.screenshot({path:'output/'+tag+'-'+width+'.jpg',quality:80})
    await p.locator('.high .editButton')[width<500?'tap':'click']()
    console.log('edit',await p.evaluate(()=>[document.activeElement.id,...['#editor','#entry .primary','#total'].map(s=>{const e=document.querySelector(s);const b=e.getBoundingClientRect();return [e.scrollWidth,e.clientWidth,e.scrollHeight,e.clientHeight,b.y,b.bottom]})]))
    await p.screenshot({path:'output/'+tag+'-edit-'+width+'.jpg',quality:75})
    await p.close()
  }
})
