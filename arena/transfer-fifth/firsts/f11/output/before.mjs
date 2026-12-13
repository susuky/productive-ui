import {run,snap,read} from './run.mjs'
import assert from 'node:assert/strict'
await run(async start=>{
  const p=await start()
  await snap(p,'baseline-desktop')
  await p.setViewportSize({width:320,height:568})
  await snap(p,'baseline-320')
  await p.locator('#entries button').nth(1).click()
  await snap(p,'baseline-edit')
  await p.fill('#total','8488.420')
  await p.locator('#entry .primary').click()
  assert.equal((await read(p)).readings[5].kWh,8488.42)
  await p.click('#undo')
  const house=(await read(p)).readings.filter(r=>r.meterId==='H1').reverse()
  assert.equal(house[1].kWh,8519.42)
  await p.selectOption('#meter','G1')
  assert.match(await p.textContent('#entries'),/254.711/)
  const a=house.map((r,i)=>{
    const before=house[i+1], d=before&&((Date.parse(r.at+'Z')-Date.parse(before.at+'Z'))/86400000), n=d&&r.kWh-before.kWh
    return {when:'May '+Number(r.at.slice(8,10)), total:r.kWh.toFixed(3), n:n?.toFixed(3),d,rate:n/d, note:r.note}
  })
  const css='<style>body{font:14px system-ui;color:#162c40;margin:12px;font-variant-numeric:tabular-nums}section{display:grid;align-items:center;gap:7px;border-top:1px solid #ccd4df;padding:9px 0}b{font-size:16px}em,small{font:13px system-ui;color:#42596e}i{background:#e5edf1;position:relative;display:block;height:7px;border-radius:2px;margin-top:4px}i:after{content:"";position:absolute;left:22%;height:13px;width:2px;background:#18395b;top:-3px}i span{display:block;height:7px;background:#1979a6}button{background:white;color:#175381;padding:8px 5px;border:1px solid #b9c4cd;border-radius:5px}strong{color:#924100}</style>'
  const h='<h3>House · H1</h3>'
  function bar(v) {return '<i><span style="width:'+v/41*100+'%;background:'+(v>18?'#c96a09':'#17749a')+'"></span></i>'}
  await p.setContent(css+h+'Read at　　Total kWh　Used kWh'+a.map(r=>'<section style="grid-template-columns:1fr 1fr 1fr auto"><div>'+r.when+'<br><small>07:30</small></div><div>'+r.total+'</div><div><b>'+(r.n||'First')+'</b>'+(r.n?'<br><small>'+r.d+' day'+(r.d>1?'s':'')+'</small>':'')+'</div><button>Edit</button>'+(r.note?'<small style="grid-column:1/5">'+r.note+'</small>':'')+'</section>').join(''))
  await snap(p,'sketch-a')
  await p.setContent(css+h+'Daily pace　　│ median 9.000 kWh/day'+a.map(r=>'<section style="grid-template-columns:1.18fr 1fr auto"><div><b>'+r.when+'</b>　07:30<br><em>'+r.total+' kWh</em></div><div>'+(r.n?'<b>'+r.n+'</b> kWh<br><small>in '+r.d+' day'+(r.d>1?'s':'')+'</small>':'First reading')+'</div><button>Edit</button>'+(r.n?'<div>'+bar(r.rate)+'</div><small style="grid-column:2/4">'+(r.rate>18?'<strong>High · </strong>':'')+r.rate.toFixed(3)+' / day</small>':'')+(r.note?'<small style="grid-column:1/4">'+r.note+'</small>':'')+'</section>').join(''))
  await snap(p,'sketch-b')
  console.log('Baseline edit, undo, switch: passed. House comparison: which interval used more per day, Laundry or Away Tuesday? Can I find the spike?')
},'input/baseline')
