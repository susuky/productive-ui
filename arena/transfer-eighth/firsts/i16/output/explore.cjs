const {chromium}=require('playwright'),{cues,show}=require('../input/show.json');
(async()=>{
 const b=await chromium.launch({args:['--disable-gpu']});
 try{
 const p=await b.newPage({viewport:{width:320,height:480},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 for (const layout of ['desk','roll']){
 await p.goto("about:blank");
 await p.setContent(`<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>
 body{font:15px Arial;margin:0;background:#17191c;color:white;line-height:1.3}
 header,footer{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 12px;background:#25272b}
 header strong{font: bold 18px Georgia;letter-spacing:-.6px}
 main{padding:12px 15px}
 small{color:#bdc0c4;font: bold 12px monospace;letter-spacing:1px}
 h1,h2,p{margin:4px 0}
 h1{font:bold 56px Arial;letter-spacing:-3px;color:#ffbc66}
 h2{font-size:21px}
 p{color:#ecc799}
 em{color:#aeb1b9}
 section{padding:10px 16px;border-top:1px solid #404448}
 section b{display:inline-block;min-width:82px;color:#94cdff}
 button{background:#beff50;font:bold 26px Arial;padding:14px 24px;flex:1;border:0;border-radius:7px}
 section div{font-size:14px;margin:3px 0 0}
 footer{position:fixed;bottom:0;left:0;right:0}
 .roll main{display:grid;grid-template-columns:65px 1fr;column-gap:14px;align-items:center;background:#322d26}
 .roll h1{font-size:29px;letter-spacing:-1px}
 .roll main small{grid-column:1/-1}
 .roll h2{font-size:18px}
 .roll button{font-size:20px;padding:14px}
 </style><body class="${layout}"><header><strong>${show.title}</strong><span>${layout=='desk'?'☰ Sheet':'⋯ Files'}</span></header><div id="screen"></div>
 <script>
 const data=${JSON.stringify(cues)};
 function draw(){
 let c=data[15];
 let control='<footer>↶ Undo<button>GO ▸</button></footer>';
 document.querySelector('#screen').innerHTML='<main><small>▶ STANDBY　 16 / 24　 SCENE TWO</small><h1>'+c.department+' '+c.number+'</h1><div><h2>'+c.trigger+'</h2><p>'+c.action+'</p><em>'+c.note+'</em></div></main>'+('${layout}'==='roll'?control.replace('<footer>','<header>').replace('</footer>','</header>'):'')+data.slice(16,'${layout}'==='desk'?17:24).map((x,i)=>'<section><b>'+x.department+' '+x.number+'</b> <small>'+(i?i+17:'FOLLOWING')+'</small><div>'+x.trigger+'<br>'+x.action+'</div></section>').join('')+('${layout}'==='desk'?control:'')
 }
 draw()
 </script>`)
 for (const step of ['orig','changed']){
 if(step==='changed') await p.evaluate(()=>{data[15].trigger='Hand leaves the rail after second knock';data.splice(16,0,data.splice(17,1)[0]);draw()})
 console.log(layout,step, await p.evaluate(()=>[innerWidth,innerHeight,document.querySelector('button').getBoundingClientRect().top]));
 await p.screenshot({path:'output/'+layout+step+'.png'})
 }
 }
 }finally{await b.close()}
})()
