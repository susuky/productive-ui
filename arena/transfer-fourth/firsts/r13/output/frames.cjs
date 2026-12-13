const points=require('../input/samples/round.json').points
require('./serve.cjs')('site',async(b,url)=>{
 const p=await b.newPage({viewport:{width:320,height:568}})
 await p.goto(url)
 await p.setContent(`<style>*{box-sizing:border-box}body{margin:0;color:#142e35;font:14px system-ui}header,nav,article{display:flex;align-items:center;padding:0 12px;gap:10px;height:50px}header{font-weight:bold}header b{margin-left:auto;color:#fff;background:#016659;padding:9px;border-radius:7px}main{height:258px;background:#f3f1e9 url('floor.svg') no-repeat center/100%;position:relative}nav{font-weight:bold;border-bottom:1px solid #c5d2ce}article{height:65px;border-bottom:1px solid #e3e6e3}article.sel{background:#eff8f5;box-shadow:inset 4px 0 #027669}i{display:grid;place-items:center;font-style:normal;font-weight:bold;background:#20494c;color:white;width:30px;height:30px;border-radius:100%}small{color:#4e6063;display:block;font:12px monospace}em{margin-left:auto;font-style:normal;font-size:20px}main i{position:absolute;top:53px;left:96px;border:2px solid white}main i+i{left:136px;outline:2px solid #eb7839}section{display:none}.b main{height:328px}.b section{display:block;position:absolute;top:120px;left:34px;padding:10px 16px;box-shadow:0 2px 12px #16292633;background:white;border-radius:10px}.b article{height:51px}.b article span{display:none}.b i+i{top:80px}.b main i:first-of-type{top:80px}</style>
 <header>海風展館　巡點　　　交接<b>＋新增</b></header><main><i>3</i><i>4</i><section><b>4　A-12　　　□ 待巡</b><br>共用展示架，勿移動<small>X 355.625　Y 425.375</small></section></main>
 <nav>巡點清單　　 已完成 2 / 6　　　↶　 ↷</nav>
 ${[2,3,4].map(j=>`<article class="${j===3?'sel':''}"><i>${j+1}</i><div><b>${points[j].name}</b>　<span>${points[j].note}</span><small>X ${points[j].x}　Y ${points[j].y}</small></div><em>□</em></article>`).join('')}`);
 await p.screenshot({path:'output/frame-a.png'});await p.evaluate(()=>document.body.className='b');await p.screenshot({path:'output/frame-b.png'})
})
