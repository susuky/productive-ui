import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import AxeBuilder from '@axe-core/playwright'
import {run,shot,input,choose,row,writeFile} from './driver.mjs'
const prefix=process.argv[2] || 'a1'
await run(async start=>{
  for(const width of [1440,390,320]){
    const page=await start(width)
    if(width===1440) {
      for(let i=0;i<20 && await page.evaluate(()=>document.activeElement.id!=='receiptSearch');i++) await page.keyboard.press('Tab')
      await page.keyboard.type('904');await page.keyboard.press('Enter');await page.keyboard.type('2404');await page.keyboard.press('Enter');await page.keyboard.type('199.25');await page.keyboard.press('Enter')
      await page.keyboard.type('10.01')
    } else {
      await choose(page,'PAY-904')
      await choose(page,'INV-2404')
      await input(page,'amount','199.25');await page.locator('#allocate').tap()
      await input(page,'amount','10.01')
    }
    for(const [mode,args] of [['plain',null],['root',2],['noRoot',{factor:2,includeRoot:false}]]) {
      const scaled=args ? await page.evaluate(enlargeText,args) : null
      const audit=await page.evaluate(auditInterface)
      const axe=mode==='plain'?await new AxeBuilder({page}).analyze():null
      const geo=await page.evaluate(()=>({
        width:innerWidth,height:innerHeight,bodyHeight:document.body.scrollHeight,bodyWidth:document.body.scrollWidth,
        overflow:[...document.querySelectorAll('body *')].filter(el=>el.clientWidth&&el.scrollWidth-el.clientWidth>2 && !el.matches('svg, input')).map(el=>[el.id||el.className||el.tagName,el.clientWidth,el.scrollWidth]),
        fonts:['body','h1','#amount','select','.row .who strong','#allocate'].map(q=>[q,getComputedStyle(document.querySelector(q)).fontSize]),
        amount:document.querySelector('#amount').value,
        submit:document.querySelector('#allocate').getBoundingClientRect().toJSON()
      }))
      const id=prefix+'-'+width+'-'+mode
      console.log(id,geo.bodyWidth,geo.bodyHeight,JSON.stringify(geo.overflow.slice(0,6)),JSON.stringify(audit).slice(0,320),JSON.stringify(axe?.violations.map(v=>[v.id,v.nodes.slice(0,2).map(n=>n.target)])))
      await writeFile('output/'+id+'.json',JSON.stringify({geo,scaled,audit,axe},null,2))
      await shot(page,id)
      if(args) await page.evaluate(restoreText)
    }
    await page.close()
  }
})
