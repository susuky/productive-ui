const launch=require('./launch.cjs'), record=require('../input/cover.json');
(async()=>{
const browser=await launch(),p=await browser.newPage();
try{
for (let mobile of [false,true]) for (let plan of ['A','B']) {
const a=plan==='A',w=mobile?320:1120;
await p.setViewportSize({width:w,height:mobile?540:630});
await p.setContent(`<style>*{box-sizing:border-box}body{margin:0;padding:3%;font:15px Arial,sans-serif;background:#edf0ed;color:#12282c}h1{font-size:26px}section{display:grid;grid-template-columns:${a?'3fr 2fr':'auto'};gap:16px}article{padding:20px;background:#112729;color:#fff;border-radius:10px}b,strong{font-size:24px;display:block;margin:20px 0;color:#a3f5c9}code{display:block;background:repeating-linear-gradient(to right,#74979a 0 1px,transparent 1px 10px);height:18px;border-top:1px solid #74979a}aside,main{padding:14px;background:white;border-radius:10px}i{display:block;background:#278272;height:6px}div{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}p{margin:12px 0}main{margin-top:16px}main div{padding:12px 0;border-top:1px solid #ccc}button{padding:8px;border:0;background:#17373b;color:white}input{width:54px;padding:6px}@media(max-width:600px){section{display:flex;flex-direction:column;gap:10px}article{padding:14px}h1{font-size:20px}b,strong{font-size:18px}aside{font-size:13px}main div{font-size:13px}}</style>
<div>Fitcheck <button>File　 Save　 Compare</button></div><h1>Rotor cover　 <small>ac-42</small></h1>
<section><article><div>Gap · mm <span>${a?'Always clear':'Clearance'}</span></div><div><b>0.115</b>0.200<strong>0.305</strong></div>${a?'<div style="border-left:2px solid #eee;padding:8px 0"><i style="background:#a3f5c9;margin-left:37.7%;height:12px;width:62.3%;border-left:1px solid white"></i></div><code></code>0':'<div>Min　　　　Nominal　　　　Max</div>'}</article>
${a?'<aside>Contribution · mm'+record.dimensions.map((d,i)=>'<p>'+d.name+'　'+[.075,.070,.035,.010][i]+'</p><i style="width:'+([100,93,47,13][i])+'%"></i>').join('')+'</aside>':''}</section>
<main><div style="border:0">Dimensions<button>＋ Add</button></div>${record.dimensions.map((d,i)=>'<div><span>'+(d.direction===1?'+':'−')+' '+d.name+'</span><span>'+(a?d.nominal:'<input value="'+d.nominal+'">')+'　'+d.lower+'　'+d.upper+' '+d.unit+'</span>'+(a?' ›':'<i style="width:'+([100,93,47,13][i])+'px"></i>')+'</div>').join('')}</main>`);
await p.screenshot({path:'output/'+plan+w+'.png'});
}
}finally{await browser.close()}
})()
