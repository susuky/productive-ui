import {run} from './env.mjs'
await run(async open=>{
const p=await open(320,530,true)
await p.locator('.jsoneditor-expand-all').first().click()
await p.getByText('copies',{exact:true}).last().click()
await p.addStyleTag({content:`
body{font:14px system-ui;color:#182948}
header{height:42px;padding:0 10px}
header button{font:inherit;font-weight:600;border:0;background:#e5edf9;color:#214b90;padding:6px 10px;border-radius:5px}
#editor .jsoneditor-menu{background:#2457ad}
#editor .jsoneditor-values{margin-left:min(58px,12%)!important}
#editor tr:has(>td>table .jsoneditor-field:focus){background:#e7f2ff;box-shadow:inset 3px 0 #1d58ba}
aside{background:#f4f8ff;border-top:2px solid #2f60ad;padding:8px 12px}
section{display:flex;gap:8px;align-items:center;justify-content:space-between;font-weight:600}
article{font:600 19px monospace;display:flex;gap:12px;align-items:center}
b{color:#1956aa;font-size:28px}
small{word-break:break-all;font:13px monospace;color:#34496e}
textarea{box-sizing:border-box;width:100%;font:15px system-ui;padding:6px;border:1px solid #8a9cb6;border-radius:5px;margin:6px 0 0;height:58px}
button{font:14px system-ui;padding:6px;color:#1b53a4;background:white;border:1px solid #809bc3;border-radius:5px}
.alt aside{order:-1;background:white}
.alt header{order:-2}
.alt article{justify-content:space-between}
.alt section{justify-content:normal}
.alt button{margin-inline-start:auto}
.alt b{text-align:right}
.alt section:nth-child(1){background:#e8f1ff;padding:0 8px}
`})
await p.evaluate(()=>{
document.querySelector('#open').innerText='JSON ▾'
document.querySelector('#download').innerText='工作檔 ▾'
document.body.insertAdjacentHTML('beforeend','<aside><section>西區 › 活動中心 › 海邊的信 <button>書籤 2 ▴</button></section><article>copies <b>2</b></article><small>branches[1].stops[1].books[1].copies</small><textarea>週五再調兩本給東區。</textarea></aside>')
})
for(const kind of ['detail-bottom','detail-top']) {
if(kind.endsWith('top'))await p.evaluate(()=>document.body.classList.add('alt'))
await p.getByText('copies',{exact:true}).last().evaluate(el=>el.scrollIntoView({block:'center'}))
await p.screenshot({path:'output/'+kind+'.png'})
}
},'input')
