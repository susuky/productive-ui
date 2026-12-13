const session=require('./session.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs')
session(async(browser,site,url)=>{
 for(const width of [1160,320]){
   const p=await browser.newPage({viewport:{width,height:width===320?568:760},hasTouch:width===320})
   p.setDefaultTimeout(2000)
   await p.goto(url)
   const act=async s=>p.locator(s)[width===320?'tap':'click']()
   await p.screenshot({path:'output/initial-'+width+'.png',fullPage:true})
   const data=await p.evaluate(()=>sample)
   await act('#entries tr:nth-child(2) button')
   await p.fill('#total','8498.42')
   await act('#entry .primary')
   assert.equal(await p.locator('td.amount').nth(1).textContent(),'8498.420')
   await act('#undo')
   assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('meter-log-v1'))),data)
   console.log('original edit/undo passed',width)
   const rows=data.readings.filter(x=>x.meterId==='H1').map((r,i,a)=>{
     const val=i?Math.round((r.kWh-a[i-1].kWh)*1000)/1000:null
     const days=i?(Date.parse(r.at+'Z')-Date.parse(a[i-1].at+'Z'))/86400000:0
     return {...r,val,days,rate:i?val/days:0}
   }).reverse()
   for(const mode of ['bars','ledger']){
     await p.setContent('<body></body>')
     await p.evaluate(({rows,mode})=>{
      document.head.innerHTML='<style>*{box-sizing:border-box}body{max-width:970px;margin:16px auto;padding:0 12px;color:#143239;font:15px system-ui;font-variant-numeric:tabular-nums}header,section,article{display:flex;align-items:center;gap:12px}h2{flex:1;margin:12px 0}button{padding:8px;border:0;background:#006857;color:white;border-radius:6px}article{padding:12px 4px;border-bottom:1px solid #d5dfdf}article div{flex:1}span{font-size:13px;color:#496167;display:block}b{display:block}i{display:block;border-radius:3px;background:var(--ink)}section{height:160px;align-items:end;margin:12px 0 8px}section div{flex:1;text-align:center}section i{max-width:54px;margin:auto}article i{margin-top:6px;height:9px}.l{flex:2}strong{color:var(--ink)}@media(max-width:480px){body{margin:4px auto}article{gap:6px}button{padding:7px}section{gap:5px}}</style>'
      document.body.innerHTML='<header><h2>House</h2><button>+ Add reading</button></header>'+(mode==='bars'?'<b>Daily use · kWh/day</b><section>'+rows.slice(0,-1).reverse().map(r=>'<div style="--ink:'+(r.rate>20?'#c64a16':'#067e70')+'">'+r.rate+'<i style="height:'+(r.rate*2.7)+'px"></i><span>May '+Number(r.at.slice(8,10))+'</span></div>').join('')+'</section>':'')+'<span>Reading · Usage (kWh)'+(mode==='ledger'?' · kWh/day':'')+'</span>'+rows.map(r=>'<article style="--ink:'+(r.rate>20?'#c64a16':'#067e70')+'"><div><b>May '+Number(r.at.slice(8,10))+'</b><span>'+r.kWh.toFixed(3)+'</span></div><div><b>'+(r.val===null?'First':r.val.toFixed(3))+'</b><span>'+(r.days?r.days+'d':'')+'</span></div>'+(mode==='ledger'&&r.days?'<div class="l"><strong>'+r.rate+(r.rate>20?' High':'')+'</strong><i style="width:'+r.rate/41*100+'%"></i></div>':'<div class="l">'+r.note+'</div>')+'<button>Edit</button></article>').join('')
     },{rows,mode})
     await p.screenshot({path:'output/'+mode+'-'+width+'.jpg',quality:78})
   }
   await p.close()
 }
})
