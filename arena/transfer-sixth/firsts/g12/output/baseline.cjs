require('./serve.cjs')(async(make,url)=>{
  const p=await make();await p.goto(url);await p.waitForSelector('.node');
  await p.screenshot({path:'output/before.png'})
  console.log('default',await p.locator('g.node').count());
  await p.locator('#editor').click();await p.keyboard.press("Control+f");console.log('search',await p.locator('.ace_search').isVisible());await p.keyboard.press('Escape')
  const dot=require('fs').readFileSync('input/dependencies.dot','utf8')
  await p.evaluate(dot=>GraphvizOnline.editor.session.setValueAndRenderGraphImmediately(dot),dot)
  await p.waitForFunction(()=>document.querySelector('g.node title')?.textContent==='intake')
  await p.locator('#share').click();await p.waitForSelector('#shareurl:visible')
  console.log('share',await p.locator('#shareurl').inputValue())
  await p.screenshot({path:'output/before-dependencies.png'})
  console.log(await p.evaluate(async()=>{
    const v=await Viz.instance(),dot=GraphvizOnline.editor.getValue()
    return [v.formats,v.renderString(dot,{format:'dot_json'}),v.renderString(dot,{format:'svg'}),v.renderString('digraph G {subgraph cluster_a {"a:b":a -> b -> c}; "a:b"->c; b->b}',{format:'dot_json'})]
  }))
  await p.locator('#engine select').selectOption("circo");await p.waitForTimeout(200)
  await p.locator('#format select').selectOption("json");await p.waitForSelector('#text');console.log('Output',JSON.parse(await p.locator('#text').textContent()).objects.length)
  const phone=await make(320,480);await phone.goto(url+'?raw='+encodeURIComponent(dot));await phone.waitForSelector('.node');await phone.screenshot({path:'output/before-mobile.png'});console.log('phone css width',await phone.evaluate(()=>innerWidth))
},'input/product')
