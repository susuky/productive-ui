require('./host.cjs')(async open=>{
  const p = await open(320,480)
  console.log(await p.locator('body').ariaSnapshot().then(s=>s.slice(0,1700)))
  console.log(await p.evaluate(()=>[...document.querySelectorAll('.svg_editor > *,#tools_top>*,#tools_bottom>*,#tool_select,#tool_undo,#main_button')].map(el=>[el.id||el.tagName,...['x','y','width','height'].map(k=>el.getBoundingClientRect()[k])]).filter(a=>a[3])))
  await p.screenshot({path:'output/start.jpg',quality:85})
})
