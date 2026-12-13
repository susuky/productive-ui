import {walk} from './browser.mjs'
import assert from 'node:assert/strict'
await walk(async page=>{
  const p=await page(320,568)
  const snap=name=>p.screenshot({path:'output/'+name+'.png'})
  await snap('before-320')
  await p.locator('#meter').selectOption('G1')
  await p.locator('#entries button').first().tap()
  await p.fill('#total','254.713')
  await p.locator('button:text-is("Save")').tap()
  await p.reload()
  await p.locator('#meter').selectOption('G1')
  assert.equal(await p.locator('#entries .amount').first().innerText(),'254.713')
  await p.locator('#meter').selectOption('H1')
  await p.setViewportSize({width:1280,height:800})
  await snap('before-1280')
  await p.setViewportSize({width:320,height:568})
  await p.evaluate(()=>{
    const rows=Array.from(document.querySelectorAll('#entries tr'),tr=>({
       date:tr.firstChild.firstChild.nodeValue,total:tr.querySelector('.amount').innerText,note:tr.querySelector('.notes').textContent
    }))
    const pairs=rows.slice(0,-1).map((r,i)=>{
       const delta=(r.total-rows[i+1].total).toFixed(3)
       const days=(Date.parse(r.date.replace(' ','T')+'Z')-Date.parse(rows[i+1].date.replace(' ','T')+'Z'))/86400000
       return {...r,day:+r.date.slice(8,10),usage:delta,days,rate:(delta/days).toFixed(2)}
    })
    const style=document.createElement('style')
    style.textContent='div.r{padding:10px 0;border-bottom:1px solid #d7dfe4; font-variant-numeric:tabular-nums}div.line{display:flex;justify-content:space-between;align-items:center} .bar{height:8px;background:#2478a5;border-radius:2px} .peak{background:#b45017} small{font-size:13px;color:#435869} h2{margin-bottom:8px}'
    document.head.append(style)
    document.body.innerHTML='<main><h2>House · H1</h2><section id="a"><small>Daily average · kWh/day</small><div class="line" style="height:144px;align-items:end">'+pairs.slice().reverse().map(r=>'<div style="display:grid;justify-items:center"><small>'+r.rate+'</small><span class="bar '+(r.rate>30?'peak':'')+'" style="height:'+r.rate*2+'px;width:22px"></span><small>'+r.day+'</small></div>').join('')+'</div>'+pairs.map(r=>'<div class="r line"><span>May '+r.day+'<br><small>'+r.total+'</small></span><b>'+r.usage+' kWh</b><button>Edit</button></div>').join('')+'</section><section id="b" hidden>'+pairs.map(r=>'<div class="r"><div class="line"><span>May '+r.day+', 07:30<br><small>'+r.total+' kWh</small></span><span style="text-align:right"><b>'+r.usage+' kWh</b><br><small>in '+r.days+(r.days===1?' day':' days')+'</small></span><button>Edit</button></div><div class="line"><div style="width:57%;background:#e9f1f7"><div class="bar '+(r.rate>30?'peak':'')+'" style="width:'+100*r.rate/41+'%"></div></div><small>'+r.rate+' kWh/day</small></div><small>'+r.note+'</small></div>').join('')+'</section></main>'
  })
  await snap('frames-a')
  await p.evaluate(()=>{document.getElementById('a').hidden=true;document.getElementById('b').hidden=false})
  await snap('frames-b')
  console.log('Before: edit and reload preserved 254.713 on G1. Frame question: compare the 41 kWh car charge to the 18 kWh gap and reach its editor.')
})
