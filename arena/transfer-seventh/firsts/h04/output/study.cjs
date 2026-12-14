const {chromium} = require("playwright")
;(async()=>{
const b=await chromium.launch({args:['--disable-gpu']})
const p=await b.newPage({locale:'en-US',isMobile:true,hasTouch:true,viewport:{width:320,height:480},deviceScaleFactor:1})
const list='<div class="head"><b>◩ &nbsp; March studio receipts</b><strong>↶ &nbsp; ⋯</strong></div><div class="tabs"><span>Receipts 6</span><b>Invoices 5</b></div><div class="tools">⌕ &nbsp; Find an invoice <strong>All statuses ⌄</strong></div>'+require('../input/ledger.json').invoices.map(i=>'<div class="row '+(i.id=='INV-2403'?'active':'')+'"><strong>$'+(i.amountCents/100).toFixed(2)+'</strong><b>'+i.client+'</b><div>'+i.id+' · '+i.project+'</div></div>').join('')
const inputs='<div class="inputs"><span>$ &nbsp; 200.00</span><strong>Allocate →</strong></div>'
const split='<section class="split"><div class="columns"><div>PAY-903 <b>$200.00</b>available</div><span>➜</span><div>INV-2403 <b>$260.00</b>owed</div></div>'+inputs+'</section>'
const lines='<section class="lines"><div class="pair"><div>PAY-903 · Ari Lee <strong>$200.00</strong></div><div>INV-2403 · Workshop <strong>$260.00</strong></div></div>'+inputs+'</section>'
for(const [i,dock] of [split,lines].entries()){
await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;font:14px Arial;color:#16292e}strong{float:right} .head,.tools,.row{padding:12px 14px;border-bottom:1px solid #dae2dd}.tabs,.columns,.inputs{display:flex;justify-content:space-around;align-items:center}.tabs>*{text-align:center;flex:1;padding:12px 0}.tabs b{box-shadow:inset 0 -2px #0c705b;color:#0c705b}.tools{color:#566471}.row div{color:#566471;font-size:12px;margin-top:5px}.row.active{background:#d8f4ea;box-shadow:inset 4px 0 #067461} section{position:fixed;inset:auto 0 0 0;border-top:1px solid #103b3f;background:#103b3f;padding:12px;color:#e6f3eb;font-size:12px;box-shadow:0 -6px 12px #1225230c} .columns div{padding:2px 12px}.columns b{display:block;font-size:20px;margin:3px 0}.columns span{font-size:20px;color:#9aefc7}.inputs{justify-content:space-between;gap:8px;margin-top:12px}.inputs>*{font-size:16px;padding:12px;background:white;color:#14292c;flex:1;border-radius:7px}.inputs strong{text-align:center;background:#8ef0c0}.lines{background:white;color:#103b3f}.lines .inputs span{outline:1px solid #729e8f}.lines .inputs strong{background:#086656;color:white}.pair div{padding:6px;font-size:14px}.pair div:before{content:"●";margin-right:8px;color:#087761}</style>'+list+dock)
await p.screenshot({path:'output/study-'+i+'.png'})
}
await b.close()
})()
