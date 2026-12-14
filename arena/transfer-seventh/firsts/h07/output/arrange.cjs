const {chromium}=require('playwright'), l=require('../input/ledger.json')
;(async()=>{let b=await chromium.launch({args:['--disable-gpu']});try{
const p=await b.newPage({viewport:{width:320,height:480},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'en-US'})
for(const style of ['A','B']) {
const rows=l.invoices.map(o=>'<button class="row" data-id="'+o.id+'"><b>'+o.client+' · '+o.project+'</b><span>$'+(o.amountCents/100).toFixed(2)+'</span><small>'+o.id+'</small></button>').join('')
await p.setContent(`<!DOCTYPE html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;color:#142f29;font:15px Arial;background:#eff2ec}header{background:#132f29;color:white;padding:16px;display:flex;justify-content:space-between}button,.tool{font:inherit;text-align:left;color:inherit;padding:10px;border:0;border-bottom:1px solid #c3cdc7;background:white;display:block;width:100%}.row{display:grid;grid-template-columns:1fr auto;gap:3px}.pair{display:grid;gap:2px;background:#b8ccc4;grid-template-columns:${style==='A'?'1fr':'1fr 1fr'}}.pair button{background:#def0e3;font-size:14px}.pair button:focus{outline:3px solid green;outline-offset:-3px}.pair b,.pair span{display:block;margin-top:6px}.list{max-height:195px;overflow:auto}.foot{padding:12px;display:grid;grid-template-columns:1fr 1fr;gap:10px;background:#f9f6ea}.foot button{background:#14604f;color:white;text-align:center;border-radius:6px}small{color:#465f56}</style>
<header><b>Matchbook</b> Undo &nbsp; Log &nbsp; Files </header><div class="pair"><button>Receipt · PAY-903<b>Workshop deposit</b><span>$200.00 available</span></button><button id="inv">Invoice · INV-2402<b>Print edition</b><span>$175.00 owed</span></button></div>
<section ${style==='A'?'hidden':''}><div class="tool">Find invoice &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; All statuses ⌄</div><div class="list">${rows}</div></section>
<div class="foot"><div><small>Amount (USD)</small><br>$ 175.00</div><button>Allocate →</button></div><script>var section=document.querySelector("section"); inv.onclick=()=>section.hidden=false; document.querySelector('[data-id="INV-2403"]').onclick=()=>{inv.innerHTML='Invoice · INV-2403<b>Workshop</b><span>$260.00 owed</span>';section.hidden=${style==='A'};document.querySelector('.foot div').innerHTML='<small>Amount (USD)</small><br>$ 0.00'}</script></html>`)
await p.screenshot({path:'output/'+style+'1.png'})
await p.locator('#inv').tap();await p.locator('[data-id="INV-2403"]').tap()
await p.waitForFunction(()=>document.getElementById("inv").textContent.includes("2403"),null,{timeout:1200}); await p.screenshot({path:'output/'+style+'2b.png'})
}
}finally{await b.close()}})()
