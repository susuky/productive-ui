const run=require('./common.cjs')
run([[1440,900],[390,640],[320,480]],async(page,w,press)=>{
 console.log(await page.locator('#summary').innerText(),await page.locator('#balance').textContent())
 await page.screenshot({path:'output/'+(process.argv[2]||'initial')+'-'+w+'.png',animations:'disabled'})
 console.log('clipped elements',await page.evaluate(()=>Array.from(document.querySelectorAll('body *')).filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>[el.tagName,el.id,el.className,el.clientWidth,el.scrollWidth])))
})
