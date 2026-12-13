const sample=require('../input/samples/evening-shift.json')
const room=sample.rooms.find(x=>x.id===sample.selectedId)
require('./runner.cjs')(async({create})=>{
const p=await create(640,480)
await p.setContent(`<!DOCTYPE html><html lang="zh-Hant"><style>
*{box-sizing:border-box}body{margin:0;font:15px/1.45 Arial, "Noto Sans CJK TC",sans-serif;color:#193a38;display:flex;background:#f5f3ed}
section{width:320px;padding:12px;border-right:1px solid #cfcab9}
header,aside,nav,footer,.r{display:flex;justify-content:space-between;align-items:center;gap:6px}
header b{font-size:18px}
aside{margin:12px 0}
aside div,button{font:inherit;color:inherit;background:#fff;border:1px solid #b9c3be;border-radius:7px;padding:9px;flex:1;text-align:center}
article{background:#fff;border-radius:14px;padding:12px;border:1px solid #d4d6ce}
h2{font:700 30px/1.3 "Noto Serif CJK TC",serif;margin:0;}
h2 strong{font:bold 21px Arial;margin-right:12px}
.a h2{text-align:center;padding:15px 0;color:#fff6de;background:#103f3f;outline:1px solid #c7a96b;outline-offset:-6px;border-radius:9px;margin:-4px -4px 0}
.b h2{display:flex;align-items:center}
.b h2 strong{display:inline-block;background:#103f3f;color:#fff6de;border-radius:6px;padding:10px 12px}
nav,footer{margin-top:12px}nav button:first-child{background:#fff1cd;border-color:#ad7618;color:#82530e;font-weight:bold}
.r{margin-top:15px}.r small{font-size:14px}
p{border:1px solid #aab5ad;border-radius:8px;padding:10px;min-height:78px;margin:6px 0;font-size:16px;white-space:pre-wrap}
footer button{padding:11px 5px}footer button:nth-child(2){background:#135956;color:#fff;flex:1.4}
aside small{font-size:14px}
</style>`+
['a','b'].map(k=>{
const filters='<aside><div>3F　　 ▾</div><div>全部狀態 ▾</div><small>7 / 14 間</small></aside>'
return '<section class="'+k+'"><header><b>旅館巡房</b><span>匯入　 匯出</span></header>'+(k==='a'?filters:'<br>')+'<article><h2><strong>'+room.floor+'</strong>'+room.name+'</h2><nav><button>◷ 待檢</button><button>⚒ 待修</button><button>✓ 完成</button></nav><div class="r"><b>備註</b><small>↶ 復原 3F 303</small></div><p>'+room.note+'</p><footer><button>‹ 上一間</button><button>儲存</button><button>下一間 ›</button></footer></article>'+(k==='b'?filters:'<br>')+'<b>3F</b>　301　302　303　304</section>'
}).join(''))
await p.screenshot({path:'output/studies.png'})
})
