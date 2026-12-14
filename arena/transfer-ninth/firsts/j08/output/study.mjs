import {run} from './harness.mjs'
await run(async open=>{
const p=await open(320,480)
const st='<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0; color:#172e47;background:#fff;font:14px/1.4 system-ui}header,main,footer{padding:10px 14px}header,nav,footer{display:flex;justify-content:space-between;align-items:center}header{background:#173150;color:white;height:28px}p{color:#536378;margin:5px 0 12px}code{font-size:13px}i{font-size:13px;background:#fff0cc;border-radius:4px;font-style:normal;color:#79450d;padding:3px 5px}article{padding:10px;background:#edf3fb;font-size:18px;margin:6px 0}mark{background:#d9eafc;color:#184f95}textarea{font:18px/1.45 system-ui;width:100%;height:75px;padding:8px;border-radius:6px;border:1px solid #7193bd}button{font:600 14px system-ui;color:#203d5b;background:#fff;border:1px solid #b6c8da;border-radius:6px;height:44px;padding:0 14px}button:last-child{background:#2557a1;color:#fff;border-color:#2557a1}footer{gap:6px}section{padding:10px 14px;background:#f5f8fc}h2{font-weight:normal;font-family:Georgia,serif;font-size:25px;margin:4px 0}em{font-style:normal;color:#19538a;background:#edf4fc;padding:5px;margin-right:5px;border-radius:5px}</style>'
for(const [i,html] of [
'<header><b>Gallery Desk</b>Beacon House　⋯</header><section><nav><b>Unfinished · 8</b><span>3 of 8　‹　›</span></nav></section><main><nav><code>tour.progress</code><i>Draft</i></nav><p>Progress through the tour. Both values are numbers.</p><article>Stop <mark>{index}</mark> of <mark>{total}</mark></article><b>Translation　·　zh-Hant</b><textarea>第 {index} 站，共 {total} 站</textarea></main><footer><button>Save draft</button><button>Approve & next</button></footer><section>tour.done　·　Empty<br><b>End of tour</b></section>',
'<header><b>‹ Unfinished　3 / 8</b>↶　　 ↷　　 ⋯</header><main><nav><code>tour.progress</code><i>Draft</i></nav><p>English</p><h2>Stop <mark>{index}</mark> of <mark>{total}</mark></h2><p>Progress through the tour. Both values are numbers.</p><nav><b>Traditional Chinese</b>Clear</nav><textarea>第 {index} 站，共 {total} 站</textarea><p><em>✓ {index}</em><em>✓ {total}</em></p></main><footer><button>Save draft</button><button>Approve & next</button></footer>'
].entries()){
 await p.setContent(st+html)
 await p.screenshot({path:'output/study-'+i+'.png'})
}
})
