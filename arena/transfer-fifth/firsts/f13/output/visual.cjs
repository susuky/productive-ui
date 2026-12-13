require('./run.cjs').run(async(browser,url)=>{
  for(const width of [1440,1024,768,390,320]){
    const p=await browser.newPage({viewport:{width,height:width<600?844:960},hasTouch:width<600})
    p.on('pageerror',console.error)
    await p.goto(url)
    p.setDefaultTimeout(1200)
    const measure=async label=>console.log(width,label,await p.evaluate(()=>({
      width:document.documentElement.scrollWidth,
      overflow:[...document.querySelectorAll('button,input,select,b,span,strong,div,h1,h2')].filter(el=>el.scrollWidth>el.clientWidth+2&&el.clientWidth>0).map(el=>el.tagName+':'+el.className+'-'+el.innerText.slice(0,24)),
      metric:document.querySelector('.values')?.innerText,
    })))
    await measure('assembly')
    await p.screenshot({path:'output/screen-'+width+'.png',fullPage:true})
    if(width<600){
      await p.click('[data-do=add]')
      await measure('add')
      await p.screenshot({path:'output/add-'+width+'.png'})
      await p.keyboard.press('Escape')
      await p.click('[data-do=compare]')
      await measure('compare')
    }
    await p.close()
  }
})
