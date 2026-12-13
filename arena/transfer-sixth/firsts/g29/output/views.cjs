const run=require("./harness.cjs")
run(async({app})=>{
  for (const [w,h] of [[320,480],[390,640],[1440,900]]) {
    const {p,loc,snap,click,ctx}=await app(w,h)
    p.on('console',m=>console.log(m.text()))
    await snap('initial-'+w)
    await click('[data-id=studio-21]')
    await loc('[name=x]').fill("95")
    await loc('[name=x]').press("Enter")
    await snap('overlap-'+w)
    console.log(w,await loc('#paper').boundingBox(),await loc('#warning').textContent(),await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollHeight]))
    if(w<=390) {await click('#choose');await snap('inventory-'+w);await click('#close-list')}
    await click('#clear')
    await snap('fixed-'+w)
    console.log('fixed',await loc('#warning').textContent())
    await ctx.close()
  }
})
