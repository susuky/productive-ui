const card=require('../site/records/breakwater.json');
const seq=card.stripes;
const colors={C01:'#F4E9D5',I07:'#253B61',T11:'#BB5138',R03:'#829458'};
const fabric=seq.map(s=>'<i style="background-color:'+colors[s.yarn]+';flex:'+s.ends+'"></i>').join('');
require('./runner.cjs')(async open=>{
 const p=await open(320,480);
 for (const way of [1,2]) {
 await p.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><style>body{font:14px Arial;color:#1d3831;background:#faf9f4;margin:18px 15px}header,section,article,div{display:flex;align-items:center;justify-content:space-between;gap:8px}h1{font:32px Georgia;margin:18px 0 14px}aside{display:flex;height:100px;margin:10px 0}i{background-image:repeating-linear-gradient(90deg,#0002 0px,transparent 1px,transparent 2px),repeating-linear-gradient(0deg,#fffa 0px,transparent 1px,transparent 3px)}strong{font:24px Georgia;display:block;margin:6px 0}article{border-bottom:1px solid #ddd;padding:11px 0}small{font-size:12px}span{color:#a1391b}</style><header><b>▨ Reed room</b>Plans　　↶　↷　 Share ↗</header><h1>Breakwater</h1>'+(way===1?'<section><small>1</small><small>2</small><small>3</small><small>4</small></section><aside>'+fabric.repeat(4)+'</aside><section><small>Width<strong>28 cm</strong></small><small>Ends<strong>224</strong></small><small>Per end<strong>2.65 m</strong></small></section>':'<section><aside style="width:130px;height:145px">'+fabric+'</aside><small>1 repeat × 4<strong>28 cm</strong>224 ends<br>2.65 m each</small></section><aside style="height:34px">'+fabric.repeat(4)+'</aside>')+'<article><b>Stripes</b>Settings <span>Stock • 1</span></article>'+seq.map((s,i)=>'<article>'+(i+1)+'<i style="width:30px;height:28px;background-color:'+colors[s.yarn]+'"></i>'+s.yarn+'　−　'+s.ends+'　+　 ⋯</article>').join(''));
 console.log(await p.evaluate(()=>[innerWidth,innerHeight]));
 await p.screenshot({path:'output/idea'+way+'.png'})
 }
})
