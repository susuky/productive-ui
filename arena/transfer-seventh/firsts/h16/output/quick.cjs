
const {run,shot}=require('./environment.cjs')
run(async open=>{
  for(const [w,h] of [[1440,900],[390,640],[320,480]]){
    const p=await open(w,h)
    await shot(p,'before-'+w)
    if(w<900){
      await p.locator('[data-id=PAY-903]').tap()
      await shot(p,'picked-'+w)
      await p.locator('[data-id=INV-2403]').tap()
      await p.locator('#max').tap()
    }else{
      await p.keyboard.press('Tab')
      for(let i=0;i<4;i++)await p.keyboard.press('Tab')
      console.log('focused after tabs',await p.evaluate(()=>document.activeElement.outerHTML.slice(0,90)))
      await p.keyboard.type('903')
      await p.keyboard.press('Enter')
      await p.keyboard.press('Enter')
      await p.keyboard.type('2403')
      await p.keyboard.press('Enter')
      await p.keyboard.press('Enter')
      await p.keyboard.type('200')
    }
    await shot(p,'active-'+w)
    if(w<900)await p.locator('#allocate').tap()
    else await p.keyboard.press('Enter')
    await shot(p,'matched-'+w)
    await p.context().close()
  }
})

