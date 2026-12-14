import {run,shot,tiny} from './testkit.mjs'
import data from '../site/data/breakwater.json' with {type:'json'}
const yarn={I07:'#253B61',C01:'#F4E9D5',T11:'#BB5138',R03:'#829458'}
await run(async open=>{
let p=await open(tiny,false)
let stripe=data.stripes.map(s=>'<i style="background:'+yarn[s.yarn]+';flex:'+s.ends+'"></i>').join('')
const band=(reps,h)=>'<section style="display:flex;height:'+h+'px">'+stripe.repeat(reps)+'</section>'
let rows=data.stripes.map((s,i)=>'<div class="row"><small>0'+(i+1)+'</small><b style="background:'+yarn[s.yarn]+'"></b>'+s.yarn+' '+({C01:'Chalk',T11:'Terracotta',I07:'Indigo',R03:'Reed'})[s.yarn]+'<span>−　'+s.ends+'　＋</span></div>').join('')
await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;background:#fbfaf6;color:#252526;font:14px Arial}main{width:320px;height:480px;padding:12px 15px}header{font:24px Georgia;margin-bottom:12px}.row{display:flex;align-items:center;gap:9px;border-top:1px solid #ddd;height:45px}b{display:block;width:26px;height:26px;border-radius:3px;box-shadow:inset 0 0 0 1px #0002}span{margin-left:auto}article{font-size:13px;display:flex;justify-content:space-between;align-items:center;margin:9px 0}em{color:#a93612}h3{font-size:16px;margin:20px 0 12px}small{color:#595550}section{position:relative}section::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,#0002 0 1px,#fff2 1px 2px),repeating-linear-gradient(90deg,#0002 0 1px,#fff2 1px 2px)}</style>'+[true,false].map(a=>'<main><header>Breakwater ⌄ <span style="float:right;font:17px Arial">↶　↷　☰</span></header>'+(a?'<article>0　　　 7　　　 14　　　 21　　　 28 cm</article>'+band(4,109)+'<article>224 ends　28 cm　265 cm/end　⚙</article>':'<article>224 ends　28 cm　265 cm/end　⚙</article>'+band(4,54)+'<article>Repeat 1 of 4</article>'+band(1,58))+'<h3>Stripes　　 Stock <em>1 short</em>　　 ＋</h3>'+rows+'</main>').join(''))
await p.evaluate(()=>document.body.style.cssText="display:flex;width:640px;overflow:hidden")
console.log('actual',await p.evaluate(()=>[innerWidth,innerHeight]))
await p.screenshot({path:'output/variants.png',fullPage:true})
})
