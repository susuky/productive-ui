const {chromium}=require("playwright"),fs=require("fs")
;(async()=>{
const b=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']})
try {
const page=await b.newPage({viewport:{width:320,height:568}})
const dishes=['chicken-rice','tofu-soup','mushroom-omelet'].map(x=>JSON.parse(fs.readFileSync('input/samples/'+x+'.json')))
const out=new Map
dishes.forEach((d,i)=>d.ingredients.forEach(r=>{
const k=r.itemId+r.unit,t=out.get(k)||{...r,quantity:0}
t.quantity+=r.quantity*[2,3,1][i]/d.servings;t.here=t.here||i===1;out.set(k,t)
}))
const content=[...out.values()].sort((a,b)=>b.here-a.here||b.name.localeCompare(a.name)).sort((a,b)=>b.name.startsWith('香')-a.name.startsWith('香'))
for(let mode of ['folio','band']){
await page.setContent(`<!doctype html><html lang=zh-Hant><meta charset=utf-8><style>
*{box-sizing:border-box}body{font:15px Arial,'Noto Sans CJK TC';color:#223930;margin:0;background:#f6f4ea}nav,article,header,section,figcaption{display:flex;justify-content:space-between;align-items:center}nav{height:54px;padding:0 14px;border-bottom:1px solid #d1cfc4}h2,h1{font-family:'Noto Serif CJK TC';margin:0}h2{font-size:20px}h1{font-size:25px}header{flex-wrap:wrap;gap:13px;margin:15px}section{font-size:20px;background:#fffdf6;border:1px solid #aea89b;border-radius:30px;width:155px;padding:8px 14px}main{background:#fffefa;margin:10px 12px;padding:6px 14px 16px;box-shadow:0 2px 10px #50301816;border-top:4px solid #224a3d}figcaption{padding:8px 0 12px;border-bottom:1px dashed #877}article{gap:9px;min-height:42px;border-bottom:1px solid #e3e5dd}small{color:#53625a;font-size:13px}.n{margin-left:auto;font:700 18px Arial}i{width:6px;height:6px;border-radius:50%}.selected i{background:#e45e35}u{text-decoration:none;min-width:21px}button{font:inherit;color:#fffdf5;background:#224a3d;border:none;padding:8px 11px;border-radius:9px}
.band{background:#fff}.band h2,.band h1{font-family:inherit}.band header{background:#254438;color:#fff;margin:0;padding:13px}.band section{padding:6px 12px;width:142px;background:#153125}.band main{margin:0 12px;padding:5px 0;border:none;box-shadow:none}.band h1{font-size:19px}.band figcaption{border-bottom:2px solid #1c352a}.band .selected{background:#f0f6ed}.band i{height:40px;border-radius:0;width:3px}.band article{gap:8px;padding-right:4px}
</style><body class=${mode}><nav><h2>週末備餐</h2>食譜 4　工作檔 ﹀</nav><header><h1>${dishes[1].title} ﹀</h1>${mode==='folio'?'<span>共 3 道</span>':''}<section>− <b>3 份</b> ＋</section><div>原配方 ↓　 ×</div></header><main><figcaption><h2>購物清單</h2><button>下載 CSV</button></figcaption>${content.map(r=>'<article class="'+(r.here?'selected':'')+'"><i></i><span>◯</span><b>'+r.name+'</b><small>'+r.variant+'</small><span class=n>'+r.quantity+'</span><u>'+r.unit+'</u></article>').join('')}</main>`)
await page.screenshot({path:'output/'+mode+'.png'})
}
}finally{await b.close()}
})()
