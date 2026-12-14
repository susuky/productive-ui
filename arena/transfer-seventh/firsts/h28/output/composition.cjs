const {chromium}=require('playwright');
const {invoices,receipts}=require('../input/ledger.json');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
 const page=await browser.newPage({viewport:{width:320,height:480},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 for (const version of ["across","ledger"]) {
 await page.setContent(`<meta name=viewport content="width=device-width,initial-scale=1"><style>
 *{box-sizing:border-box}body{margin:0;font:14px Arial;background:#f6f6ee;color:#173f36}header{display:flex;gap:12px;align-items:center;padding:12px;background:#113c34;color:white;font:20px Georgia,serif}
 header span{color:#c7eb80}main{margin:10px}div{display:flex;justify-content:space-between;align-items:center}article{background:#fff;border:1px solid #d9ded4;border-radius:8px;overflow:hidden}section{padding:9px;flex:1;position:relative}aside{font:12px monospace;line-height:1.6}strong{display:block;font: bold 19px Arial;}p{margin:4px 0}.across section+section{border-left:1px dashed #bacabf}.ledger>div{display:block}.ledger section{display:flex;align-items:center;justify-content:space-between;gap:6px;padding-left:26px}.ledger section::before{position:absolute;left:10px;content:"";width:7px;height:7px;border:2px solid #1e6550;border-radius:100%}.ledger section+section{border-top:1px dashed #bacabf}.ledger small{text-align:right}.ledger section+section::before{background:#1e6550}
 footer{padding:10px;background:#e3efcf;display:flex;justify-content:space-between}input,button{width:48%;height:42px;border:1px solid #8b978d;background:white;border-radius:6px;font:bold 16px Arial;padding:8px}button{background:#134d3e;color:white}nav{padding:15px 0;font-weight:bold}li{list-style:none;border-top:1px solid #c5d3c9;padding:10px 6px;line-height:1.6}li.sel{background:#dfedda;box-shadow:inset 3px 0 #217359}
 </style><header><span>▤</span>March studio receipts</header><main><article class="${version}"><div><section><label><aside>PAY-903</aside><b>Ari Lee</b><p>Workshop deposit</p></label><small><strong>$200.00</strong> available</small></section><section><label><aside>INV-2403</aside><b>Ari Lee</b><p>Workshop</p></label><small><strong>$260.00</strong> owed</small></section></div><footer><input value="$ 200.00"><button>Allocate</button></footer></article><nav>Receipts 6　　 Invoices 5</nav>${invoices.slice(1).map(i=>'<li class="'+(i.id==='INV-2403'?'sel':'')+'"><div><b>'+i.client+'</b><b>$'+(i.amountCents/100).toFixed(2)+'</b></div>'+i.id+' · '+i.project+'</li>').join('')}</main>`);
 await page.screenshot({path:'output/'+version+'.png'});
 }
 } finally{await browser.close()}
})()
