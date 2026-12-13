import { run, sample } from './harness.mjs'
import { readFile } from 'node:fs/promises'
const data=JSON.parse(await readFile(sample))
const room=data.rooms.at(-1)
const common=`<meta name="viewport" content="width=device-width,initial-scale=1"><style>
*{box-sizing:border-box}body{background:#f3f4ef;font:16px/1.45 system-ui;color:#163b37;margin:0}header,nav,section,footer,article,aside{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:10px 12px}header{background:white;font-size:15px}nav{font-size:14px}b{font-size:18px}aside{overflow:hidden;justify-content:end;padding-top:0}aside div{padding:5px 9px;background:white;border-radius:6px;white-space:nowrap}small,article small{display:block;font-size:13px}aside div:last-child{background:#117063;color:white}main{margin:2px 12px;background:white;border-radius:12px;overflow:hidden}section{background:#153e39;color:white;padding:14px}section b{font-size:27px}section i{color:#ebcc88;font-style:normal}article{padding:12px}span{border:1px solid #bccdc6;padding:9px;flex:auto;text-align:center;border-radius:7px}textarea{width:92%;margin:8px 4%;border:1px solid #aabdb5;font:16px system-ui;padding:6px;border-radius:6px}label{margin-left:4%}footer{padding:8px 12px 14px}footer b{background:#117063;color:white;text-align:center;padding:10px;flex:1;border-radius:7px}article span:first-child{background:#ffecca}header b:before{content:'◈ ';color:#117063}</style><header><b>旅館巡房</b> 匯入　匯出　復原</header><nav>3F ⌄　全部狀態 ⌄ <small>7 / 14 間</small></nav>`
const rail='<aside>'+data.rooms.slice(-7).map(r=>`<div><b>${r.name}</b><small>${r.floor} ${r.status}</small></div>`).join('')+'</aside>'
const editor=`<main><section><i>${room.floor}</i><b>${room.name}</b><small>${room.status}</small></section><article><span>○ 待檢</span><span>◇ 待修</span><span>✓ 完成</span></article><label>備註</label><textarea rows=3>${room.note}</textarea><footer><span>上一間</span><b>儲存</b><span>下一間</span></footer></main>`
await run(async({page})=>{const p=await page(320,568)
for (const [label,body] of Object.entries({rail:rail+editor,rows:editor+rail.replace('<aside>','<aside style="display:grid;grid-template-columns:repeat(2,1fr);margin-top:4px;">')})){
 await p.setContent(common+body)
 await p.screenshot({path:'output/frame-'+label+'.png'})
}})
