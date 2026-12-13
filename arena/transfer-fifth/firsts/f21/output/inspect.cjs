require('./browser.cjs')(async open=>{
  const p=await open(320,480)
  await p.screenshot({path:'output/before.png'})
  console.log(await p.evaluate(()=>[...document.querySelectorAll('.svg_editor > *,#tools_top > *,#tools_bottom > *, #main_button > *')].map(el=>[el.id||el.className, ...['x','y','width','height'].map(k=>Math.round(el.getBoundingClientRect()[k]))])))
  console.log(await p.locator('body').innerText())
})
