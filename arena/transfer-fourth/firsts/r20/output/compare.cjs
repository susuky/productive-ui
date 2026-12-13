const sample=require('../input/samples/evening.json');
const data=sample.attendees.filter(a=>a.session==='下午');
const control=a=>'<button class="'+(a.checkedIn?'done':'')+'">'+(a.checkedIn?'✓ 已報到':'+ 報到')+'</button>';
const text=a=>'<div class="main"><strong>'+a.name+'</strong><br>'+a.organization+'</div>';
const code=a=>'<div class="id"><b>'+a.ticket+'</b><br>'+a.session+'</div>';
const detail='<aside>'+code(data[3])+text(data[3])+'<p>'+data[3].notes.replace('\n','<br>')+'</p>'+control(data[3])+'</aside>';
require('./runner.cjs')(async({open})=>{
const p=await open(360,560);
for(const design of ['tickets','cards']){
await p.setContent(`<!doctype html><html lang="zh-Hant"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
*{box-sizing:border-box}body{margin:0;color:#163641;background:#eef3f3;font:15px/1.5 system-ui}header{display:flex;align-items:center;justify-content:space-between;background:#103d44;color:white;padding:14px 16px}h1{margin:0;font-size:22px}article,aside,.row{background:white;border-radius:10px}main{max-width:1060px;margin:16px auto}aside{padding:20px;align-self:start}button{font:600 15px system-ui;min-height:44px;border:0;border-radius:9px;background:#00635a;color:white;padding:0 12px;min-width:86px}.done{color:#0b655b;background:#ebf7f3}.row{display:flex;align-items:center;gap:14px;border-bottom:1px solid #d9e3e4;padding:15px 14px}aside strong{font-size:24px}.id,.main{color:#516768;font-size:14px}b,strong{color:#14363d;font-size:17px}b{font:700 17px monospace}.main{flex:auto}.id{border-right:1px dashed #95abab;padding-right:14px}.sel{background:#dcf4ed;box-shadow:inset 4px 0 #0b6257}nav{background:white;border-bottom:1px solid #bfd0d0;padding:12px 14px;font-weight:600}nav span{color:#576977;display:block;font-weight:400;margin:0 0 10px;padding:9px 12px;border-radius:6px;background:#edf2f2}aside{display:none}.cards .row{flex-wrap:wrap;border-radius:14px;justify-content:space-between}.cards .row p{margin:0;flex:1 0 100%}.cards article{background:none;display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 10px}.cards .id{border:none}.cards .main{flex:0 0 100%}.cards .main strong{font-size:21px}.cards button{flex:1}@media(min-width:780px){main{display:grid;grid-template-columns:1.8fr 1fr;gap:20px}aside{display:block}.cards article{grid-template-columns:1fr 1fr 1fr}.cards aside{grid-row:1}.cards main{grid-template-columns:1fr 2.4fr}}@media(max-width:780px){main{margin-top:1px}}
</style><body class="${design}"><header><h1>海岸開放日</h1>↶ 復原 C112　檔案 ⌄</header><main><section><nav><span>搜尋姓名、單位或票號</span>下午 ⌄　　 全部 7　未報到 5　已報到 2</nav><article>${data.map(x=>'<div class="row '+(x.id===sample.selectedId?'sel':'')+'">'+(design==='tickets'?code(x)+text(x):text(x)+code(x))+control(x)+'</div>').join('')}</article></section>${detail}</main></body></html>`);
for(const width of [360,1140]){await p.setViewportSize({width,height:width===360?560:800});await p.screenshot({path:'output/'+design+width+'.jpg'});}
}
});
