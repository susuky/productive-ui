const fs=require('node:fs');
const out='output/'+process.argv[2];fs.mkdirSync(out);
require('./serve.cjs')(async({launch})=>{
  for (const [w,h] of [[1440,900],[390,640],[320,480]]) {
    const p=await launch(w,h)
    const act=async sel=>w===1440?p.locator(sel).click():p.locator(sel).tap();
    const shot=async name=>{
      await p.screenshot({path:out+'/'+w+'-'+name+'.png'})
      console.log(name,await p.evaluate(()=>[document.body.scrollWidth,document.querySelector('#reviewBody').scrollHeight,document.querySelector('#reviewBody').clientHeight,[...document.querySelectorAll('body *')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>e.id||e.className)]))
    }
    try{
      await shot('home')
      await act('#newLoan')
      await p.fill('#find','Jamie')
      if(w===390) await shot('member')
      await act('#results button[aria-label*="M-007"]')
      await act('#results button[aria-label*="T-002"]')
      await act('#results button[aria-label*="T-003"]')
      if(w!==390) await shot('basket')
      if(w!==1440)await act('#review')
      await p.fill('#note','Café — "été", 你好\nBring the battery')
      if(w!==1440) await shot('review')
      await act('#submitLoan')
      await act('button[data-asset="T-002"]')
      if(w===320) await shot('partial')
      await p.context().close()
    } catch(e){await shot('fail');console.error(e)}
  }
})
