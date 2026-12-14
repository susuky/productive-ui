const {chromium} = require("playwright"), show=require("../input/show.json")
;(async()=>{
 const b=await chromium.launch({args:['--disable-gpu']})
 const p=await b.newPage({viewport:{width:320,height:480},deviceScaleFactor:1,isMobile:true,hasTouch:true})
 for(const variant of ["desk","sheet"]){
 const [a,n,f]=show.cues.slice(15)
 const cue=c=>c.department+' '+c.number
 await p.setContent(`<!DOCTYPE html><meta name="viewport" content="width=device-width,initial-scale=1"><style>
 * {box-sizing:border-box} body{margin:0;background:#121618;color:#faf9f5;font:15px Arial;}
 header,main,footer,section{padding:12px 16px} header,footer{display:flex;align-items:center;justify-content:space-between;}
 header{height:46px;border-bottom:1px solid #3f4447} main{background:#202527} em{color:#b1c0c7;font:12px monospace}
 .standby{color:#a3ff65;letter-spacing:1px;font:bold 12px monospace} small{color:#bcc3c8;font-size:13px}
 .LX{color:#ffcc64} .SND{color:#b2afff} .big{display:block;font:bold 64px/1.18 'Liberation Sans Narrow',Arial}
 p{line-height:1.36;font-size:20px;margin:6px 0 10px} section{display:grid;grid-template-columns:85px 1fr;align-items:center;line-height:1.5}
 footer{position:fixed;bottom:0;width:100%;gap:12px;border-top:1px solid #404546;background:#121618}
 footer b{background:#a3ff65;color:#121618;text-align:center;border-radius:7px;padding:14px;font-size:22px;flex:1}
 main u{text-decoration:none;float:right} .sheet .big{display:inline-block;font-size:32px;width:85px} .sheet section{border-top:1px solid #394044}
 </style><body class="${variant}"><header><b>◩ The Paper Window</b> Sheet ☰　⋯</header>
 <main><div><u>✎ Edit</u><span class=standby>▶ NEXT</span>　<em>Scene Two • 16</em></div>
 <strong class="LX big">${cue(a)}</strong>${variant==='desk'?'<br>':''}<small>${variant==='desk'?'TRIGGER':'　'+a.id}</small>
 <p><strong>${a.trigger}</strong></p><small>ACTION</small><p>${a.action}</p><small>▢　${a.note}</small></main>
 <div style="padding:10px 16px 0"><em>FOLLOWING</em></div>
 ${(variant==='sheet'?[n,f]:[n]).map(x=>'<section><b class="'+x.department+'">'+cue(x)+'</b><div>'+x.trigger+'<br><small>'+x.action+'</small></div></section>').join('')}
 <footer>↶ Undo　<b>▶ GO</b></footer></body>`)
 await p.screenshot({path:'output/'+variant+'.png'})
 }
 await b.close()
})()
