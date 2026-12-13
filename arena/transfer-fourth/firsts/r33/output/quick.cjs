const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({args:['--disable-gpu']})
 const p=await b.newPage({viewport:{width:652,height:580}})
 const ys=[.1,.3,.5,.7,.9,1.45],r=ys.map((y,i)=>y-i*.25-1/30)
 let ui=""
 for(let i=0;i<2;i++){
  ui+='<aside><header>校正曲線<span>R²　0.949367</span></header><strong>y = 0.025 x + 0.033333</strong><svg width="290" height="290"><text x="0" y="19">反應值 AU</text>'
  for(let j=0;j<5;j++)ui+='<path d="M32 '+(30+j*38)+'h246" stroke="#d6dce4"/><text x="1" y="'+(34+j*38)+'">'+((4-j)*.4).toFixed(1)+'</text>'
  ui+='<path d="M32 178L272 60" stroke="#007867" stroke-width="2.5"/>'
  if(!i)ui+='<text x="0" y="209">殘差 AU</text><path d="M32 240H272" stroke="#A4ABB8"/>'
  ys.forEach((y,j)=>{let x=32+48*j,cy=182-y*95,c=j===5?"#B34722":"#007867",ry=240-180*r[j]
   ui+='<circle cx="'+x+'" cy="'+cy+'" r="5" fill="'+c+'"/>'
   if(!i)ui+='<path d="M'+x+' 240V'+ry+'" stroke="'+c+'" stroke-width="2"/><circle cx="'+x+'" cy="'+ry+'" r="4" fill="'+c+'"/>'
   else ui+='<path d="M'+x+' '+cy+'v'+r[j]*95+'" stroke="'+c+'" stroke-width="2"/>'
   ui+='<text x="'+x+'" y="'+(i?206:285)+'" text-anchor="middle">'+j*10+'</text>'
  })
  ui+='</svg><section>s5　重測 50 mg/L　<b>+0.166667</b></section><h3>未知樣本</h3>'+['18.666667','26.666667','6.666667'].map((x,n)=>'<p>u0'+(n+1)+'　'+(n===2?'QC, "低值"':'北側')+'<b style="color:#006959">'+x+' mg/L</b></p>').join('')+'</aside>'
 }
 await p.setContent('<style>body{background:#eff3f4;font:14px Arial,"Noto Sans CJK TC";display:flex;margin:0;gap:8px;color:#203538}aside{background:white;width:290px;padding:15px}header{font-size:18px;font-weight:700}span,b{float:right;font-size:14px}strong{display:block;margin:12px 0;font-size:19px}text{font-size:12px;fill:#475866}section{padding:12px;background:#fff3e7;color:#9e3816}p{border-top:1px solid #dde3e4;padding:8px 0;margin:0}</style>'+ui)
 await p.screenshot({path:"output/quick.png"});await b.close()
})()
