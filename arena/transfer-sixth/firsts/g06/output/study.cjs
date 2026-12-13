require('./harness.cjs')(async({open,fs})=>{
const p=await open(320,480);
await p.evaluate(async d=>{
 const svg=(await Viz.instance()).renderSVGElement(d);
 document.querySelectorAll('link, style').forEach(x=>x.remove());
 document.head.insertAdjacentHTML('beforeend','<meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;background:#f7f8fb;color:#1b2540;font:14px Arial}header{font-weight:700;padding:16px;background:#182542;color:white}nav{float:right}svg{width:96%;height:164px;margin:auto;display:block}.current path{stroke:#175aca;fill:#175aca}.current text{fill:white}section{background:white;border-top:1px solid #d8dde5;padding:14px 16px}h2{margin:0;font-size:21px}code{font-size:13px;color:#1459bd}aside{display:flex;gap:6px;margin:18px 0}aside>*{flex:1}b{display:block;margin-top:8px;font-size:16px}small{color:#456080}textarea{width:100%;font:16px/1.45 Arial;margin-top:6px;border:1px solid #b9c3d6;border-radius:6px;padding:10px}article{display:none}.b article{display:flex;justify-content:space-between;align-items:center}.b svg{height:117px}.b h2,.b aside{display:none}article strong{padding:12px;background:#175aca;color:white;border-radius:6px}article strong code{display:block;font-size:12px;color:white}.b label{display:block;margin-top:20px}</style>');
 document.body.innerHTML='<header>GraphvizOnline<nav>DOT　Share</nav></header><main></main><section><h2>Check　<code></code></h2><aside><div><small>↘ Incoming</small><b>Intake</b></div><div><small>↗ Outgoing</small><b>Records</b></div></aside><article>Intake → <strong>Check<code></code></strong> → Records</article><label>Node note<textarea rows="3"></textarea></label></section>';
 document.querySelector('main').append(svg);
},fs.readFileSync('input/dependencies.dot','utf8'));
for(let which of ['a','b']) for(let key of ['check_east','check_west']){
 await p.evaluate(([which,key])=>{
 document.body.className=which;
 for(let c of document.querySelectorAll('code'))c.textContent=key;
 for(let n of document.querySelectorAll('.node'))n.classList.toggle('current',n.querySelector('title').textContent===key);
 document.querySelector('textarea').value=key==='check_east'?'Confirm owner.\nCheck retry limit.':'Verify queue.';
 },[which,key]);await p.screenshot({path:'output/'+which+key+'.png'})
}
})
