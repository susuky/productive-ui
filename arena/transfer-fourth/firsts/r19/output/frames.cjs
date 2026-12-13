const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch();try{
let p=await b.newPage({viewport:{width:390,height:650}});
for(let n of [0,1]){
const xy=(x,y)=>[30+x*6.25,231-y*125];
let rows=[.1,.3,.5,.7,.9,1.45],cols=['#087365','#ae4219'];
let dots=rows.map((y,i)=>'<circle cx="'+xy(i*10,y)[0]+'" cy="'+xy(i*10,y)[1]+'" r=6 stroke=white stroke-width=2 fill='+cols[+(i===5)]+' />').join('');
let resid=rows.map((y,i)=>'<line x1="'+(30+i*62.5)+'" x2="'+(30+i*62.5)+'" y1="311" y2="'+(311-(y-(i*.25+1/30))*226)+'" stroke='+cols[+(i===5)]+' stroke-width="6"/>').join('');
let sample=(a,b,c)=>'<p style="display:flex;justify-content:space-between"><span>'+a+'　北側</span><span>'+b+'　　 <b style="color:#096e5b">'+c+'</b></span></p>';
await p.setContent('<style>body{margin:0;font:15px Arial,"Noto Sans CJK TC";color:#183a33}header{padding:12px 16px;background:#103e38;color:white}main{padding:14px}h3{margin:0 0 10px;font-size:20px}p{margin:0;padding:8px 6px;border-bottom:1px solid #dae5e2}b{font-size:18px}</style><header>校正曲線工作台　　　　　工作檔　 匯出</header><main><h3>y = 0.025 x + 0.0333　　 R² 0.974</h3><svg width=360 height="'+(n?255:357)+'">'+[0,.5,1,1.5].map(y=>'<path d="M30 '+(231-y*125)+' h313" stroke="#dae5e2" /><text x=2 y="'+(236-y*125)+'">'+y+'</text>').join('')+'<text x=0 y=16>響應值 AU</text><path d="M30 227 L342 71" stroke="#087365" stroke-width=2 fill="none"/>'+dots+(n?'<text x=150 y=46>最大殘差　s5 +0.1667</text>'+rows.map((y,i)=>'<line x1="'+(30+i*62.5)+'" x2="'+(30+i*62.5)+'" y1="'+(231-y*125)+'" y2="'+(227-i*31.25)+'" stroke="#ae4219" stroke-width=3/>').join(''):'<path d="M30 311 H342" stroke="#888"/><text x=0 y=278>殘差 AU</text>'+resid)+rows.map((y,i)=>'<text x="'+(26+i*62.5)+'" y=251>'+i*10+'</text>').join('')+'</svg><p style="background:#fef3eb">s5　重測 50 mg/L　　+0.1667　　 排除</p>'+(n?'<h3>殘差</h3><p>s0 +.0667　 s1 +.0167　 s2 −.0333</p><p>s3 −.0833　 s4 −.1333　 s5 +.1667</p>':'')+'<h3 style="margin-top:14px">未知樣本　　　　　濃度 mg/L</h3>'+sample('u01','0.50','18.6667')+sample('u02','0.70','26.6667')+'</main>');await p.screenshot({path:'output/variant'+n+'.png'})}
}finally{await b.close()}})()
