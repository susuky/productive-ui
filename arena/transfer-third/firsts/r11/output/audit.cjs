const {AxeBuilder}=require('@axe-core/playwright')
const fs=require('node:fs')
const prefix=process.argv[2]||'before'
require('./session.cjs')(async (browser,url)=>{
  const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
  const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
  const out={}
  async function check(p,label,axe=true) {
    const audit=await p.evaluate(auditInterface)
    const wrapper=axe? await new AxeBuilder({page:p}).include('header').include('aside').include('dialog').include('#message').analyze():null
    const violations=wrapper?.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])
    out[label]={audit,violations}
    console.log(label, 'axe',JSON.stringify(violations)?.slice(0,700),'audit',Object.keys(audit),JSON.stringify(audit.findings?.slice(0,3))?.slice(0,1000))
    await p.screenshot({path:'output/'+prefix+'-'+label+'.png'})
  }
  for(const width of [1280,320]) {
    const phone=width===320
    const context=await browser.newContext({viewport:{width,height:phone?480:760},hasTouch:phone,isMobile:phone})
    const p=await context.newPage()
    p.setDefaultTimeout(2500)
    p.on('pageerror',e=>console.log('pageerror',e.message))
    await p.goto(url+'site/index.html')
    await p.setInputFiles('#workfile','output/desktop.work.json')
    await p.waitForTimeout(180)
    await check(p,'active-'+width)
    if(phone) {
      await p.locator('#show-list').tap()
      await check(p,'drawer')
      await p.locator('#close').tap()
      await p.locator('.work .choice').tap()
      await check(p,'menu',false)
      await p.keyboard.press('Escape')
    }
    for (const option of [2,{factor:2,includeRoot:false}]) {
      await p.evaluate(enlargeText,option)
      await check(p,(option===2?'root-':'fixed-')+width,false)
      await p.evaluate(restoreText)
    }
    await context.close()
  }
  fs.writeFileSync('output/'+prefix+'-audit.json',JSON.stringify(out,null,2))
})
