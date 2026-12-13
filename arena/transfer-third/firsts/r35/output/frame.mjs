import {run,shot,example} from './session.mjs'
await run(async({make})=>{
const p=await make(640,568,'input/')
await p.setContent(`<html lang="zh-Hant"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>
*{box-sizing:border-box} body{margin:0;background:#f2f6fa;color:#18314b;display:flex;font:15px/1.35 "Noto Sans CJK TC"}
main{width:320px;padding:0 12px;border-right:1px solid #ccc}
header,.row,.filters,.group{display:flex;gap:6px;align-items:center}
header{height:50px}b{font-size:18px;margin-right:auto}header span{padding:8px}
.filters{height:52px}button{background:white;border:1px solid #bfcdda;border-radius:8px;font:inherit;color:inherit;font-weight:bold;min-height:44px;flex:1}
section{background:white;margin:0 -12px;padding:12px;border-block:1px solid #d1dce5}
h2{margin:0;display:flex;gap:8px;font-size:24px;align-items:center}
em{font:700 18px system-ui;background:#e5ecff;color:#2142ae;padding:5px 6px;border-radius:6px}
textarea{border:1px solid #acbacd;display:block;width:100%;padding:8px;font:16px/1.45 'Noto Sans CJK TC';margin:4px 0 8px;border-radius:8px}
.row{margin:8px 0}small{margin-left:auto;font-size:13px} .action{display:flex;gap:6px}
.action button:nth-child(2){color:#fff;background:#214bb7;border-color:#214bb7;flex:1.4}
.group div{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;flex:1}.group button{font-size:14px}
.group button:last-child{background:#234cb5;color:white;grid-column:span 2}
.status button:nth-child(1){background:#eef4ff;box-shadow:0 0 0 1px #1a50c1;border-color:#1a50c1;color:#1a50c1}
</style>`+
[false,true].map(reverse=>{
const title='<header><b>▣ 旅館巡房</b><span>⇩ 匯入</span><span>⇧ 匯出</span></header>'
const room=example.rooms.at(-1)
const editor='<section><h2><em>'+room.floor+'</em>'+room.name+'<small>↶ 復原 3F 303</small></h2><div class="row status"><button>◷ 待檢</button><button>⚒ 待修</button><button>✓ 完成</button></div>備註<textarea rows="2">'+room.note+'</textarea><div class="action"><button>‹ 上一間</button><button>儲存</button><button>下一間 ›</button></div></section>'
const nav='<div class="filters"><button>3F ﹀</button><button>全部狀態 ﹀</button>7 / 14</div><div class="group">3F<div>'+example.rooms.slice(7).map(r=>'<button>'+({'待檢':'◷','待修':'⚒','完成':'✓'}[r.status])+' '+r.name+'</button>').join('')+'</div></div>'
return '<main>'+title+(reverse?nav+'<br>'+editor:editor+nav)+'</main>'
}).join(''))
await shot(p,'frames')
})
