require('./harness.cjs')(async({newPage,snap,source,sample})=>{
 const p=await newPage(1300,796);await p.goto(source)
 await p.locator('#map').click({position:{x:550,y:330}})
 console.log('point',await p.locator('#position').innerText())
 await p.getByText('分區圖').click(); await p.locator('#map').focus();await p.keyboard.press('ArrowRight');await p.waitForTimeout(400)
 console.log('pan',await p.evaluate(()=>window.venueMap.getCenter()))
 await p.getByRole('button',{name:'全館'}).click(); await p.getByText('平面圖').click();await snap(p,'original')
 await p.setViewportSize({width:320,height:568})
 await p.evaluate(sample=>{
  document.querySelector('header').innerHTML='<h1>海風展館</h1>巡點紀錄'
  document.querySelector('.leaflet-control-layers').style.display='none'
  document.querySelector('#map').style.minHeight='0'
  const el=document.createElement('section')
  document.body.appendChild(el)
  el.style='height:258px;background:white;flex-shrink:0;padding:12px 16px;color:#113c42'
  el.innerHTML='<b style="margin-right:110px">巡點清單</b>已完成 2 / 6'+sample.points.slice(2,5).map((pt,i)=>'<div style="padding:10px 0;border-bottom:1px solid #bfcec9;background:'+(i===1?'#d9f8ee':'white')+'"><b style="padding:0 8px">0'+(i+3)+'　'+pt.name+'</b>'+pt.note+'<br><small style="padding-left:49px">X '+pt.x+'　 Y '+pt.y+'</small></div>').join('')
  const map=window.venueMap;map.invalidateSize().setView(sample.view.center,0)
  sample.points.forEach((pt,i)=>L.marker([pt.y,pt.x],{icon:L.divIcon({html:'<b style="background:#15464a;border-radius:30px;color:white;padding:6px;font-size:14px;">0'+(i+1)+'</b>',className:'point',iconAnchor:[i===2?30:5,28]})}).addTo(map))
 },sample)
 await snap(p,'sketch-list')
 await p.evaluate(()=>{const el=document.querySelector('section');el.innerHTML='<b>‹　巡點清單　　　 04 / 06　　　‹　›</b><hr><label>名稱　　<input style="font:inherit;width:136px" value="A-12"></label>　□ 完成<p>X　355.625　　 Y　425.375</p><label>備註<textarea style="width:100%;font:inherit">共用展示架，勿移動</textarea></label>'})
 await snap(p,'sketch-detail')
})
