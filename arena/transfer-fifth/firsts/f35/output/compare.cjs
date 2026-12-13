const {chromium}=require('playwright'),path=require('node:path');
(async()=>{
const b=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-gpu']});
try {
const p=await b.newPage();
await p.goto('file://'+path.resolve('input/baseline/index.html'));
await p.evaluate(()=>{
let a=book.readings.filter(r=>r.meterId==='H1').map((r,i,arr)=>{
const prev=arr[i-1],days=prev?(Date.parse(r.at+'Z')-Date.parse(prev.at+'Z'))/86400000:0,used=prev?(r.kWh-prev.kWh).toFixed(3):null,rate=days?(used/days):null;return {...r,day:Number(r.at.slice(8,10)),days,used,rate};});
const css='<style>body{margin:0;background:#f4f6f5;font:14px/1.35 system-ui;color:#163344}article{padding:15px;width:100%;max-width:950px;margin:auto}h1{margin:0 0 15px;font-size:22px}button{float:right;background:#164a59;color:white;border:none;padding:7px 10px;font:inherit}i{display:block;background:#109581;height:10px;border-radius:2px}div{display:flex;align-items:center;gap:12px;padding:12px 6px;border-bottom:1px solid #d4dbd9;background:white}section{height:167px;display:flex;align-items:flex-end;gap:10px;background:white;padding:10px;margin-bottom:14px}div>span{min-width:55px}section>span{flex:1;display:grid;gap:4px;text-align:center;font-size:13px}div span:last-child{margin-left:auto}small{display:block;color:#536572;font-size:13px}strong{font-size:17px}.hi{color:#914500;background:#fff2db}.hi i{background:#d57111}@media(max-width:500px){.note{display:none}div{gap:5px}div>span{min-width:36px}strong{font-size:15px}small{font-size:12px}}</style>';
const head='<h1>House · H1 <button>+ Add reading</button></h1>';
const A='<article>'+head+'Used per day · 9 kWh median'+[...a].reverse().map(x=>'<div class="'+(x.rate>18?'hi':'')+'"><span>May '+x.day+'<small>07:30</small></span><span>'+x.kWh.toFixed(3)+'<small>kWh</small></span><span>'+(x.days?'<strong>'+x.used+'</strong><small>in '+x.days+'d</small>':'First')+'</span><span style="flex:2">'+(x.rate?'<i style="width:'+x.rate/41*100+'%"></i><small>'+x.rate+' /d</small>':'')+'</span><span class="note" style="flex:1">'+x.note+'</span><span>Edit</span></div>').join('')+'</article>';
const B='<article>'+head+'Average kWh / day · May 2026<section>'+a.slice(1).map(x=>'<span class="'+(x.rate>18?'hi':'')+'">'+x.rate+'<i style="height:'+x.rate/41*95+'px"></i>'+x.day+'</span>').join('')+'</section>'+[...a].reverse().map(x=>'<div><span>May '+x.day+', 07:30<small>'+x.note+'</small></span><span style="flex:1;text-align:right">'+x.kWh.toFixed(3)+'</span><span style="flex:1;text-align:right"><strong>'+(x.used||'First')+'</strong><small>'+(x.days?'in '+x.days+'d':'')+'</small></span><span>Edit</span></div>').join('')+'</article>';
document.head.innerHTML=css;document.body.innerHTML=A+B;document.querySelectorAll('article').forEach(e=>e.style.boxSizing='border-box');
});
for (const [width,height] of [[1000,655],[320,500]]) {
await p.setViewportSize({width,height});
for(let i=0;i<2;i++){await p.evaluate(n=>document.querySelectorAll('article').forEach((el,k)=>el.hidden=k!==n),i);await p.screenshot({path:'output/test'+i+'-'+width+'.png'})}
}
}finally{await b.close()}
})();
