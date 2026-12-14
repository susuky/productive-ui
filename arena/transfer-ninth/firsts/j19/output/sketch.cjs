require('./browser.cjs')(async create=>{
 const p=await create()
 const card=require('../input/inputs/breakwater.json')
 const palette=Object.fromEntries(require('fs').readFileSync('input/inputs/cones.csv','utf-8').trim().split('\n').slice(1).map(x=>{let [k,s,h]=x.split(',');return[k,[s,h]]}))
 const strips=card.stripes.map(({yarn,ends},i)=>'<b style="background-color:'+palette[yarn][1]+';flex:'+ends+'">'+(i+1)+'</b>').join('')
 const html=v=>`<meta name="viewport" content="width=device-width, initial-scale=1"><style>
 body{margin:14px;background:#faf9f5;color:#212f3a;font:14px Arial}section,article,header,div{display:flex;justify-content:space-between;align-items:center}article{margin:11px 0 16px}section{align-items:stretch;position:relative;border-bottom:5px solid #b1aa9b40}section:after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(to right,transparent 0 2px,#16141045 2px 3px,#ffffff4f 3px 4px),repeating-linear-gradient(transparent 0 2px,#ffffff33 2px 3px,#16141028 3px 4px)}b{display:grid;place-items:center;color:#fff;text-shadow:0 1px 3px #000;font-size:14px}h1{font:32px Georgia;margin:20px 0 12px}small{font:12px Arial;color:#566264}div{padding:10px 0;border-bottom:1px solid #dadada}i{color:#9d341d;font-weight:bold}aside{padding:4px;margin:1px;flex:1;font-size:11px;text-align:center;border-inline:1px solid #777}</style>
 <header><strong>Reed room　⌄</strong>Undo　Redo　Share</header><h1>Breakwater</h1>
 <article>28 cm wide <span>224 ends</span><span>265 cm / end</span></article>
 <section style="height:${v?80:142}px">${strips.replace(/>\d</g,'><').repeat(4)}</section>
 ${v?'<article>1 repeat　 ·　 56 ends   <span>× 4</span></article><section style="height:54px">'+strips+'</section>':'<article>'+[1,2,3,4].map(n=>'<aside>'+n+'</aside>').join('')+'</article>'}
 <div><strong>Stripes</strong> <i>Stock • 1 short</i> Setup</div>
 ${card.stripes.map(({yarn,ends},i)=>'<div><span>'+(i+1)+'　<span style="background:'+palette[yarn][1]+';padding:5px 13px"></span>　'+palette[yarn][0]+'　<small>'+yarn+'</small></span><span>−　'+ends+'　+　⋯</span></div>').join('')}`
 for (const mode of [0,1]){await p.setContent(html(mode));await p.screenshot({path:'output/sketch'+mode+'.png'})}
 console.log(await p.evaluate(()=>[innerWidth,innerHeight]))
})
