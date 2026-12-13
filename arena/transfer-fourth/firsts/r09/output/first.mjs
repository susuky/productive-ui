import {check,sample,shot} from './serve.mjs';
await check(async({page:p})=>{
 await shot(p,'original');
 await p.locator('#map').click({position:{x:600,y:450}});
 console.log(await p.locator('#position').innerText());
 await p.locator('.leaflet-control-zoom-in').click();await p.waitForTimeout(350);
 await p.keyboard.press('ArrowRight');await p.waitForTimeout(350);
 console.log(await p.evaluate(()=>[venueMap.getCenter(),venueMap.getZoom()]));
 await p.getByText("分區圖").click();
 await p.locator('#home').click();await p.waitForTimeout(360);
 console.log(await p.evaluate(()=>[venueMap.getCenter(),venueMap.getZoom(),document.querySelector('.leaflet-image-layer').src]));
 await p.getByText("平面圖").click();
 await p.setViewportSize({width:320,height:568});
 await p.waitForTimeout(300);
 await p.evaluate(s=>{
  document.querySelector('header').style.display='none';
  const aside=document.createElement('section');
  aside.innerHTML='<b>巡點記錄　2 / 6</b>'+s.points.map((pt,i)=>'<p style="margin:6px;padding:6px 4px;background:'+(i==3?'#e0f2ee':'white')+'"><b style="background:'+(pt.done?'#157560':'#ffab44')+';border-radius:16px;display:inline-block;padding:1px 6px">'+(i+1)+'</b>　<strong>'+pt.name+'</strong>　<small>'+pt.note.split('\n')[0]+'</small><br><small style="margin-left:42px">X '+pt.x+'　Y '+pt.y+'</small></p>').join('');
  aside.style='background:white;height:310px;overflow:auto;padding:10px';
  document.body.append(aside);venueMap.invalidateSize();venueMap.fitBounds([[0,0],[600,900]],{animate:false});
  window.probes=s.points.map(pt=>L.marker([pt.y,pt.x]).addTo(venueMap));
 },sample);
 await shot(p,'plan1');
 await p.evaluate(s=>{
  window.probes.forEach((m,i)=>{
   m.setIcon(L.divIcon({html:'<b style="background:'+(s.points[i].done?'#157560;color:white':'#ffab44;color:#22363b')+';border-radius:50%;width:26px;height:26px;line-height:26px;display:block;text-align:center;box-shadow:0 0 0 2px white;transform:translateX('+(i===2?-15:i===3?15:0)+'px)">'+(i+1)+'</b>',iconSize:[26,26],className:'prototype'}));
  });document.querySelector('section p:nth-of-type(3)').scrollIntoView();
 },sample);await shot(p,'plan2');
});
