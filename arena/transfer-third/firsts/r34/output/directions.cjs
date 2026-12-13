const {chromium}=require('playwright'), fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-gpu']});
try{const p=await b.newPage({viewport:{width:320,height:568}});
const plan=['chicken-rice','tofu-soup','mushroom-omelet'].map((id,i)=>({...require('../input/samples/'+id+'.json'),n:[3,2,1][i]}));const all=new Map();
for(const r of plan) for(const g of r.ingredients){const key=g.itemId+g.unit, row=all.get(key)||{...g,q:0};row.q+=g.quantity*r.n/r.servings;all.set(key,row)}
const shopping='<div class="paper"><h2>購物清單 <small>'+all.size+' 項</small><span>↓ CSV</span></h2>'+[...all.values()].sort((a,b)=>a.name==='香菇'?-1:b.name==='香菇'?1:0).map(g=>'<div class="row"><i></i>'+g.name+' <small>'+g.variant+'</small> <b>'+g.q+' '+g.unit+'</b></div>').join('')+'</div>'
const active=plan[1]
for(const mode of ['a','b']){await p.setContent(`<!doctype html><html lang=zh-Hant><style>
*{box-sizing:border-box}body{margin:0;color:#2c342a;background:#f5f1e6;font:15px Arial,'Noto Sans CJK TC',sans-serif}header{padding:14px 16px;display:flex;align-items:center;font:bold 18px "Noto Serif CJK TC",serif;border-bottom:1px solid #d1cbbb}span,b{margin-left:auto}span{font:600 14px "Noto Sans CJK TC",sans-serif;color:#924025}
article{padding:18px 15px}h2{margin:0 0 7px;display:flex;align-items:center;font:bold 20px 'Noto Serif CJK TC'}small{font:13px 'Noto Sans CJK TC';margin-left:6px;color:#655e50}
.row{display:flex;align-items:center;border-top:1px solid #dbd5c8;padding:10px 0}
i{border-radius:5px;border:1px solid #6f8167;width:18px;height:18px;margin-right:10px}
section{display:flex;align-items:center;gap:12px}strong{display:inline-flex;justify-content:space-around;align-items:center;border:1px solid #b3ab98;background:#fffdf6;color:#303d30;border-radius:12px;line-height:44px;width:145px;font-size:18px}.paper{padding:16px;margin:0 12px;background:#fffef8;box-shadow:1px 2px 6px #3b1d0912;border-top:4px solid #44664a}
em{font-style:normal;font-size:68px}.act{background:#ffe6c7;border-radius:9px}.act strong{width:126px}article>div{display:flex;justify-content:space-between;align-items:center;padding:7px 5px;height:54px}
</style><header>週末備餐<span>開啟工作檔　⋮</span></header><article>${mode==='a'?'<section><em>🍲</em><main><h2>'+active.title+'</h2><strong>−　2 份　＋</strong></main></section><section style="margin-top:14px">共 3 道菜<span>更換菜色 〉</span></section>':plan.map(r=>'<div class="'+(r===active?'act':'')+'">'+r.title+(r===active?'<strong>−　2 份　＋</strong>':r.n+' 份　〉')+'</div>').join('')}</article>${shopping}`);await p.screenshot({path:'output/design-'+mode+'.png'})}
}finally{await b.close()}})();
