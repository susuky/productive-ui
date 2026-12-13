const check=require('./check.cjs')
const data=require('../input/samples/round.json')
check(async open=>{
 for (const [w,h] of [[1040,625],[360,530]]) {
  for(const style of ['ledger','bubble']){
   const p=await open(w,h)
   await p.evaluate(({data,style})=>{
    document.body.className=style
    const rows=data.points.map((it,i)=>'<div class="row"><b>'+String(i+1).padStart(2,0)+'　'+it.name+'</b>　'+(it.done?'✓':'')+'<br><small>'+it.note+'</small></div>').join('')
    const edit='<section><b>04　A-12</b>　◯ 標記完成<br><input value="共用展示架，勿移動"><br>X 355.625　　 Y 425.375</section>'
    document.querySelector('header').innerHTML='<strong>海風展館　　2 / 6</strong><div>＋ 新增巡點　　 交接</div>'
    document.body.insertAdjacentHTML('beforeend','<aside>'+(style==='ledger'?edit:'')+rows+'</aside>'+(style==='bubble'?edit:''))
    const s=document.createElement('style')
    s.innerHTML='body{display:grid;grid-template:56px 1fr /280px 1fr}header{justify-content:space-between;grid-column:1/-1;min-height:auto}aside{background:white;z-index:1200;grid-area:2/1;overflow:auto;min-height:0}#map{grid-area:2/2;min-height:0}section,.row{padding:14px;border-bottom:1px solid #ddecdf}section{background:#e2f1ee;line-height:2}input{padding:6px;width:85%}.bubble #map{grid-column:1/-1}.bubble aside{margin:78px 20px 20px;box-shadow:0 5px 22px #0002}.bubble section{position:absolute;bottom:54%;left:50%;z-index:1000;transform:translateX(-50%);width:270px;box-shadow:0 4px 24px #0002;background:white}@media(max-width:500px){body{grid-template:54px 1fr 210px/1fr}aside{grid-area:3/1}#map{grid-area:2/1}.bubble #map{grid-row:2/4}.bubble aside{margin:auto 12px 24px;max-height:110px}.bubble section{bottom:48%}header{padding:8px;font-size:14px}}'
    document.head.append(s)
    venueMap.invalidateSize({pan:false});venueMap.setView(data.view.center,1,{animate:false})
    data.points.forEach(it=>L.marker([it.y,it.x]).addTo(venueMap))
   },{data,style})
   await p.screenshot({path:'output/'+style+w+'.png'})
  }
 }
},'input/app')
