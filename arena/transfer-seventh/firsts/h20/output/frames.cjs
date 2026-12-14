const run=require('./run.cjs')
const {regions}=require('../site/session.json')
const {peaks}=require('../site/waveform.json')
function wave(left,n,y,h){
 let lines=''
 for(let x=0;x<288;x+=3){
 let m=left+n*x/288
 let amp=peaks[Math.floor(m/20)]*h*.76
 lines+='<path stroke="'+(m>=9200&&m<10500?'#dcff85':'#91aec2')+'" stroke-linecap="round" stroke-width="1.8" d="M'+x+' '+(y-amp)+'v'+amp*2+'"/>'
 }
 return lines
}
function proto(detail){
 const l=detail?6800:0,n=detail?6000:20000,X=ms=>288*(ms-l)/n
 const y=detail?106:90,H=detail?38:62
 let l1=X(9200),l2=X(10500)
 return '<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;font:14px Arial;color:#18212a}header{padding:12px 16px;font-size:19px;font-weight:bold}section{background:#19252e;color:white;padding:10px 16px}article{padding:10px 16px;border-bottom:1px solid #dddddd}span{font:13px monospace}b{font-size:17px}p{margin:5px 0 0;font-size:14px}</style><header>Field Notes</header><section><b>Morning market</b>　 ·　 Mono　 8 kHz<svg width="288" height="172" style="display:block;margin:7px 0">'+(detail?wave(0,20000,19,30)+'<rect fill="#b2f5f22e" stroke="#c4d7d8" x="98" y="2" width="86" height="34" rx="3"/>':'')+
 regions.map(r=>'<text text-anchor="middle" font-size="13" font-family="monospace" font-weight="bold" fill="'+(r.id==='R03'?'#dcff85':'#c1d5db')+'" x="'+X((r.startMs+r.endMs)/2)+'" y="'+(detail?57:16)+'">'+r.id+'</text>').join('')+
 '<rect fill="#cbff7933" stroke="#dcff85" x="'+l1+'" y="'+(y-H)+'" width="'+(l2-l1)+'" height="'+H*2+'"/>'+wave(l,n,y,H*2)+[l1,l2].map((x,i)=>'<rect width="21" height="34" rx="5" x="'+(x+(detail?i?0:-21:-10))+'" y="'+(y+(detail?0:i?44:-44)-17)+'" fill="#dcff85"/>').join('')+
 '<text x="0" y="168" fill="#b8c7cf" font-size="12">'+(detail?'6.8 s':'0 s')+'</text><text x="288" text-anchor="end" y="168" fill="#b8c7cf" font-size="12">'+(detail?'12.8 s':'20 s')+'</text></svg><b>▶</b>　<span>09.200—10.500 s</span>　 Preview R03</section><header>Regions　　⌕　　＋ Add</header>'+
 regions.slice(1,3).map(r=>'<article style="background:'+(r.id==='R03'?'#f1ffcf':'white')+'"><span>'+r.id+'</span>　<b>'+r.label+'</b>　<span>'+r.startMs+'–'+r.endMs+' ms</span><p>'+r.note+'</p></article>').join('')
}
run(async({page})=>{const p=await page(320);for(const d of [true,false]){await p.setContent(proto(d));await p.screenshot({path:'output/frame-'+(d?'detail':'whole')+'.png'})}})
