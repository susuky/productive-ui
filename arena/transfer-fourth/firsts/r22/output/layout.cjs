const fs=require('fs'),{chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({headless:true});
try{
const p=await b.newPage();
for(const width of [1120,360]){
await p.setViewportSize({width,height:width===360?578:660});
await p.setContent('<style>body{background:#f2f6fb;font:14px Arial,"Noto Sans CJK TC";color:#1e3048;margin:16px}main{display:grid;grid-template-columns:1.2fr 1fr;gap:14px;}article,aside{background:white;border:1px solid #d7dfeb;border-radius:10px;padding:15px;}header,h2{display:flex;justify-content:space-between;gap:10px;align-items:center;margin:0 0 14px}h2{font-size:18px}header{font-size:21px}b,small{color:#1e57c7}section{margin:12px 0;font-size:22px}p{display:grid;grid-template-columns:30% 15% 15% 40%;margin:0;align-items:center;border-top:1px solid #e2e5eb;padding:13px 5px;}i{display:inline-block;vertical-align:middle;height:9px;background:#2157c2}p.on{background:#fff0dc;color:#963d00}small{font-size:14px}svg{width:100%}body.b main{grid-template-columns:1fr 1.5fr}body.b article{order:2}body.b aside{order:1}.b svg{max-height:345px}@media(max-width:650px){body{margin:5px}article,aside{padding:10px}main,body.b main{grid-template-columns:1fr}p{font-size:13px}section{font-size:19px}}</style><header><strong>校正曲線工作台</strong> <small>匯入　　儲存工作檔</small></header><main></main>');
await p.addScriptTag({path:'site/data.js'});
for(const variant of ['a','b']){
await p.evaluate(variant=>{
document.body.className=variant;
const d=csvData(example.standards,'standards'),f=regress(d),u=csvData(example.unknowns,'unknowns');
const chart='<svg viewBox="0 0 490 '+(variant==='a'?370:300)+'">'+[0,1,2,3,4,5].map(i=>'<path stroke="#d5dde8" d="M20 '+(i*45+15)+'h448 M'+(25+86*i)+' 10v'+(variant==='a'?325:245)+'"/>').join('')+'<path d="M25 235L455 47" stroke="#2554ce" stroke-width="3"/>'+d.map((r,i)=>'<circle fill="'+(i===5?'#cf6200':'#143961')+'" r="6" cx="'+(25+86*i)+'" cy="'+(240-150*r.response)+'"/><text x="'+(20+i*86)+'" y="'+(variant==='a'?365:268)+'">'+r.concentration+'</text>'+(variant==='a'?'<path d="M'+(25+i*86)+' 300v'+(-200*f.residual(r))+'" stroke="'+(i===5?'#cf6200':'#2763ce')+'" stroke-width="10"/>':'')).join('')+(variant==='a'?'<path stroke="#153b60" d="M10 300h470"/>':'')+'</svg>';
document.querySelector('main').innerHTML='<article><h2>線性擬合 <small>6 / 6 納入</small></h2><section>y = 0.025x + 0.033333　 <b>R² 0.9494</b></section>'+chart+'<p class="on">s5　重測 50 mg/L <span>1.45</span> <span>+0.1667</span> <strong>　　排除</strong></p></article><aside><h2>標準品 <small>匯入　　匯出</small></h2><p>納入　名稱<span>mg/L</span><span>AU</span>殘差 (AU)</p>'+d.map((r,i)=>'<p class="'+(i===5?'on':'')+'"><span>☑ '+r.id+' '+r.label+'</span><span>'+r.concentration+'</span><span>'+r.response+'</span><span>'+f.residual(r).toFixed(4)+(variant==='b'?' <i style="width:'+Math.abs(f.residual(r)*240)+'px"></i>':'')+'</span></p>').join('')+'<h2>未知樣本 <small>匯出結果</small></h2>'+u.map(r=>'<p><span>'+r.id+' '+r.label+'</span><span></span><span>'+r.response+'</span><b>'+f.invert(r).toFixed(5)+' mg/L</b></p>').join('')+'</aside>';
},variant)
await p.screenshot({path:'output/'+variant+width+'.png'});
}
}
}finally{await b.close()}
})();
