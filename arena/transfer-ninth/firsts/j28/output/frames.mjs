import {page,close} from './env.mjs'
import {readFileSync} from 'node:fs'
const colors=Object.fromEntries(readFileSync('site/data/cones.csv','utf8').trim().split('\n').slice(1).map(line=>{const [id,name,color]=line.split(',');return [id,{name,color}]}))
const plan=JSON.parse(readFileSync('site/data/breakwater.json'))
const bars=plan.stripes.map(x=>'<i style="background:'+colors[x.yarn].color+';flex:'+x.ends+'"></i>').join('')
const rows=plan.stripes.map((x,i)=>'<div><small>0'+(i+1)+'</small><s style="background:'+colors[x.yarn].color+'"></s><b>'+colors[x.yarn].name+'</b> <small>'+x.yarn+'</small> <em>−　'+x.ends+'　+</em></div>').join('')
try{for(let i=1;i<=2;i++){
 const p=await page(320,480,false)
 await p.setContent('<meta name=viewport content="width=device-width, initial-scale=1"><style>body{background:#f7f5f0;color:#282925;margin:14px;font:14px Arial}h1{font:34px Nimbus Roman;margin:20px 0 10px}article,section,div{display:flex}article,section{position:relative}article:after,section:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,#0002 0 1px,#fff2 1px 2px,transparent 2px 4px), repeating-linear-gradient(0deg,#0001 0 1px,transparent 1px 2px)}article{height:100px}section{height:34px}div{align-items:center;border-bottom:1px solid #ccc;gap:8px;padding:8px 0}em{margin-left:auto;font-style:normal}small{font:12px Hack}strong{color:#963927}span{float:right}s{height:30px;width:30px;border-radius:4px}</style>Reed Room　⌄ <span>↶　　 ↷　　 Sheet</span><h1>Breakwater</h1>'+(i===1?'<article>'+bars.repeat(4)+'</article><p>28 cm　　 224 ends　　2.65 m / end</p><p><b>Stripes　　 Setup　　 <strong>2 short</strong></b></p>': '<strong>28 cm　224 ends　2.65 m each</strong><p><section>'+bars.repeat(4)+'</section></p>1 repeat <span>× 4</span><article>'+bars+'</article>')+rows)
 await p.screenshot({path:'output/proof'+i+'.png'})
 console.log(await p.evaluate(()=>[innerWidth,innerHeight]))
}}finally{await close()}
