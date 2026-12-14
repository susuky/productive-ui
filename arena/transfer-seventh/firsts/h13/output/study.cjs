const {chromium}=require('playwright');
const {receipts,invoices}=require('../input/ledger.json');
const $=n=>'$'+(n/100).toFixed(2);
const html=(mode,n)=>{
 const i=invoices[n],p=receipts[1],top=mode===0;
 return `<meta name="viewport" content="width=device-width, initial-scale=1"><style>
 @font-face {font-family:d;src:url(data:font/ttf;base64,${require('fs').readFileSync(__dirname+'/DM-Sans.ttf').toString('base64')})}*{box-sizing:border-box}
 body{margin:0;color:#123631;font:14px d}header,nav,section>div,.go,.go div{display:flex;align-items:center;justify-content:space-between;gap:7px}header{padding:10px;font-size:18px;font-weight:700}b,small{display:block}small{font:12px d;color:#556763}nav{padding:7px 16px;border-bottom:2px solid #196553}
 section>div{padding:10px;border-bottom:1px solid #c2d0cd}section{height:calc(480px - 253px);overflow:auto}section>div:nth-child(${n+1}){background:#d4f3e9;border-left:4px solid #136854}
 aside{background:#093c38;color:white;padding:10px 12px;display:grid;grid-template-columns:${top?'1fr':'1fr 1fr'};gap:7px;height:176px}aside p{margin:0;display:flex;flex-direction:${top?'row':'column'};justify-content:space-between;align-items:center}aside b{font-size:16px}aside small{color:#c2dfd6} .go{grid-column:1/-1;} .go div{flex:1;background:white;color:#123631;padding:10px;border-radius:6px} .go b{background:#afe67a;color:#163323;padding:10px 17px;border-radius:6px}
 </style><header>March studio receipts <span>↶　⋮</span></header>${top?'':'<nav>Receipts <strong>Invoices (5)</strong> All ▾</nav>'}
 ${top?'':list()}<aside>
 <p><span><small>${p.id} · Ari Lee</small>${p.reference}</span><span><small>Available</small><b>${$(p.amountCents)}</b></span></p>
 <p><span><small>${i.id} · Ari Lee</small>${i.project}</span><span><small>Owed</small><b>${$(i.amountCents)}</b></span></p>
 <div class="go"><div>$ 65.75 <span>Max</span></div><b>Allocate</b></div></aside>${top?'<nav>Receipts <strong>Invoices (5)</strong> All ▾</nav>'+list():''}`;
 function list(){return '<section>'+invoices.map(x=>`<div><span><b>${x.client}</b><small>${x.id} · ${x.project}</small></span><b>${$(x.amountCents)}</b></div>`).join('')+'</section>'}
};
(async()=>{const b=await chromium.launch({args:['--disable-gpu']});try{
const page=await b.newPage({viewport:{width:320,height:480},locale:'en-US',deviceScaleFactor:1,isMobile:true,hasTouch:true});
for(let mode=0;mode<2;mode++)for(let n=1;n<3;n++){await page.setContent(html(mode,n));await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:'output/study'+mode+n+'.png'})}
const ref=await b.newPage({viewport:{width:1440,height:900}});ref.setDefaultTimeout(4500);
await ref.goto('https://oil-ui-gallery.vercel.app/works/vesper/live/index.html',{waitUntil:'domcontentloaded',timeout:11000});
await ref.locator('.attention-tab').click();await ref.locator('text=Lumina AI').first().click();
await ref.screenshot({path:'output/vesper-operated.png'});
} finally{await b.close()}})();
