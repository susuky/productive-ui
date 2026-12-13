const prefix=process.argv[2]||'first'
require('./runner.cjs')(async p=>{
 const shot = async name=>{await p.waitForTimeout(100);await p.screenshot({path:'output/'+prefix+'-'+name+'.png'});console.log(name,await p.evaluate(()=>({current:document.querySelector('[data-current]')?.node?.getPath(),text:document.getElementById('target').textContent,bounds:Array.from(document.querySelectorAll('#editor,#inspector,#active,#target,#note,[data-current]')).map(el=>[el.id||el.tagName,...['x','y','width','height'].map(k=>Math.round(el.getBoundingClientRect()[k]))]),win:document.documentElement.scrollWidth})))}
 const copies=p.locator('div.jsoneditor-field').filter({hasText:/^copies$/})
 await shot('desktop')
 await p.locator('#toggleMark').click()
 await p.locator('#note').fill('預留 2 本給讀書會，週三領書。')
 await copies.last().click(); await p.locator('#toggleMark').click()
 await p.locator('#note').fill('找西區服務台確認。明天補 2 本《海邊的信》。')
 await shot('saved')
 for(const [width,height] of [[390,844],[320,568],[320,480]]) {
   await p.setViewportSize({width,height})
   await p.locator('#locate').click()
   await shot(width+'-'+height)
   if(height===568) {
    await p.locator('#showList').click();await shot('drawer');await p.locator('.entry').first().click();await shot('jump')
   }
 }
})
