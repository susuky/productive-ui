require('./with-browser.cjs')(async({page,fs})=>{
 const work=JSON.parse(fs.readFileSync('input/samples/evening-shift.json'))
 for(const [w,h] of [[320,568],[1300,768]]){
 const p=await page(w,h,'input')
 const rooms=work.rooms.filter(r=>r.floor==='3F')
 const r=rooms.find(r=>r.id===work.selectedId)
 const style='<style>*{box-sizing:border-box;margin:0}body{font:15px/1.4 system-ui;color:#163e42;background:#f5f4ec;display:flex;flex-direction:column;height:100dvh}header,nav,aside,footer,section{display:flex;justify-content:space-between;align-items:center;gap:7px}header{padding:15px 12px;background:white}nav{padding:9px 12px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(64px,1fr));align-content:start;gap:5px;overflow:auto;padding:0 12px 12px;flex:1}main span {display:grid;place-items:center;border:1px solid #a6b8b4;background:white;border-radius:5px;height:62px;font-size:14px}main b{font-size:18px}main span:last-child{color:white;background:#163e42}article{background:white;padding:14px}section{margin:10px 0}i{font-style:normal;text-align:center;padding:10px 0;border:1px solid #9aa;flex:1;border-radius:6px}i:first-child{background:#e3eeee;border-color:#164347}textarea{margin-bottom:12px;display:block;min-height:74px;width:100%;padding:7px;font:16px/1.4 system-ui}footer i:last-child{background:#175750;color:white;flex:2}h2{font-size:28px}@media(min-width:850px){.b{display:grid;grid-template-columns:2fr 1fr;grid-auto-rows:min-content}.b header{grid-column:span 2}.b article{grid-column:2;grid-row:2/4}main{grid-template-columns:repeat(4,1fr)} main span{height:105px}.a article{width:64%;align-self:center}}</style>'
 const top='<header><b>旅館巡房</b><span>匯入　匯出　復原</span></header>'
 const board='<nav>3F ▾　　 所有狀態 ▾　　 7 / 14</nav><main>'+rooms.map(r=>'<span><b>'+r.name+'</b>'+r.status+'</span>').join('')+'</main>'
 const editor='<article><aside><h2>'+r.floor+'　'+r.name+'</h2>待檢</aside><section><i>◷ 待檢</i><i>⚒ 待修</i><i>✓ 完成</i></section>備註<textarea>'+r.note+'</textarea><footer><i>←</i><i>儲存</i><i>下一間 301 ›</i></footer></article>'
 for(const mode of ['a','b']){
  await p.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">'+style+'<body class="'+mode+'">'+top+(mode==='a'?editor+board:board+editor))
  await p.screenshot({path:'output/frame-'+w+'-'+mode+'.png'})
 }
 await p.close()
 }
})
