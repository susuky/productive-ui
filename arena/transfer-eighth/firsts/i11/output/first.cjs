require('./browser.cjs')(async ({p,mobile,shot,width})=>{
  await p.evaluate(()=>document.fonts.ready)
  let click=async s=>mobile?p.locator(s).tap():p.locator(s).click()
  async function capture(stage) {
    console.log(stage,await p.evaluate(()=>[innerWidth,document.body.scrollWidth,document.activeElement.id,...[...document.querySelectorAll('dialog[open],.reviewBody,#picker,input')].filter(el=>el.offsetWidth&&el.scrollWidth>el.clientWidth+2).map(el=>[el.id,el.clientWidth,el.scrollWidth])]))
    await shot('first-'+stage)
  }
  await capture('home')
  await click('#newLoan')
  if(width===320)await capture('member')
  await click('[data-id=M-007]')
  await click('[data-id=T-002]')
  await click('[data-id=T-003]')
  await click('[data-id=T-005]')
  await capture('tools')
  if (mobile) {
    await click('#review')
    await capture('review')
  }
  await click('#submitLoan')
  console.log((await p.locator('#loans tr').first().innerText()).slice(0,250))
})
