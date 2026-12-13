const {launch,device}=require('./browser.cjs')
const rows=require('./sample.json')
const heats=[[10,6,3,11,7,12],[8,2,4,9,1,5]]
const card=(id,slot,scratch,mode)=>{
  let r=rows[id-1], withdrawn=scratch&&id===7
  return '<section class="'+(withdrawn?'off':'')+'">'+(mode===0?'<i>'+(slot+1)+'</i>':'')+'<div><b>'+r.name+'</b><small>'+r.team+' · '+r.swimmer_id+'</small></div><code>'+(withdrawn?'Vacant':r.seed_time||'No time')+'</code>'+(mode===0?'<span>⇄</span>':'')+'</section>'
}
;(async()=>{let b=await launch();try{
for(let mode of [0,1])for(let scratch of [false,true]){
let p=await b.newPage(device(320,480))
await p.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><style>body{font:15px Arial;color:#0c2154;margin:0;background:#e9f2fb} header{padding:15px;color:white;background:#0c2154;font-weight:bold;font-size:17px} h1{font-size:20px;margin:12px} h2{margin:0;padding:7px 10px;background:#0451c3;color:white;font:italic 700 22px Arial Narrow} main{margin:0 8px} section{background:white;padding:8px 8px 8px 0;display:flex;align-items:center;gap:8px;border-bottom:1px solid #c9dded} small,code,b{display:block}small{color:#4c6386;font-size:12px;margin-top:3px} i{width:35px;display:grid;place-items:center;background:#c2edff;padding:6px 0;font:bold italic 22px Arial;border-right:4px double #0a6699}code{margin-left:auto;font:bold 15px monospace}span{padding:7px;font-size:18px}.off{background:#ffeadd;color:#943521}.off b{text-decoration:line-through}article{display:grid;grid-template-columns:1fr 1fr;gap:2px 6px}article section{display:block;padding:4px 4px 4px 10px}article code{margin-top:1px;background:none;font:14px Arial}</style><header>Riverside Club Meet</header><h1>50 m Freestyle</h1><main>'+(mode===0?heats.map((h,i)=>'<h2>HEAT 0'+(i+1)+'</h2>'+h.map((id,n)=>card(id,n,scratch,0)).join('')).join(''):'<article><h2>HEAT 01</h2><h2>HEAT 02</h2>'+heats[0].map((id,n)=>heats.map(h=>card(h[n],n,scratch,1).replace('<b>','<b>'+(n+1)+'. ')).join('')).join('')+'</article>')+'</main>')
await p.screenshot({path:'output/study-'+mode+'-'+Number(scratch)+'.png'})
await p.close()
}}finally{await b.close()}})()
