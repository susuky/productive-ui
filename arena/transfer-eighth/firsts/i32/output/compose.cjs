const sample=require('../input/sample.json');
require('./browser.cjs')(async fresh=>{
 const page=await fresh(320,480);
 const member=id=>sample.members.find(m=>m.id===id);
 const asset=id=>sample.assets.find(a=>a.id===id);
 const rows=sample.loans.filter(l=>l.memberId==='M-007'||l.memberId==='M-001');
 for(const mode of ['ledger','tags']){
 const tag=mode==='tags';
 const markup=rows.map(l=>{
 const m=member(l.memberId);
 const status=l.items.length===2?'1 of 2 out':'1 out';
 const items=l.items.map(i=>{
 const name=asset(i.assetId).name;
 return '<div class="row">'+(tag?'<kbd>'+i.assetId+'</kbd><b>'+name+'</b>':'<span>'+name+'<small>'+i.assetId+'</small></span>')+(i.returnedOn?'<small>✓ Returned<br>Dec 12</small>':'<button>Return</button>')+'</div>';
 }).join('');
 return '<section><div><strong>'+m.name+'</strong> '+m.id+'<small>'+l.id+'</small></div><p>Out Dec '+Number(l.borrowedOn.slice(8))+' · Due Dec '+l.dueOn.slice(8)+'<em>'+status+'</em></p>'+items+'<p>'+l.note+'</p></section>';
 }).join('');
 await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{background:#f6f8f7;color:#16332d;font:14px/1.35 system-ui;margin:8px}section{background:#fff;border:1px solid #c4d7cd;border-radius:9px;margin:0 0 9px;padding:12px}strong{font-size:16px;margin-right:4px}small,em,p{color:#51675e;font-size:13px;font-style:normal}em,div>small{float:right}p{margin:4px 0 10px}.row{display:flex;gap:8px;align-items:center;border-top:1px solid #dae3dc;min-height:54px}button,.row small{margin-left:auto;text-align:right}button{height:44px;color:#005341;background:#fff;border:1px solid #aabfb5;border-radius:6px;font-weight:650}small{display:block}kbd{font:700 13px monospace;white-space:nowrap;padding:4px 6px 4px 13px;clip-path:polygon(8px 0,100% 0,100% 100%,8px 100%,0 50%);position:relative;color:#503815;background:#ffe1a0}kbd:before{content:"";position:absolute;top:10px;left:5px;width:4px;height:4px;background:#fff;border-radius:100%}</style>'+markup);
 await page.screenshot({path:'output/'+mode+'.png'});
 }
});
