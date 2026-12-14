const {run,original,shot}=require('./work.cjs')
run(async({page})=>{
 let p=await page(320)
 const e=original('zh-Hant').entries[3]
 for(const paired of [false,true]){
  await p.setContent(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>
 *{box-sizing:border-box}body{margin:auto;color:#1b3044;font:15px/1.4 system-ui;background:#fff}
 main{padding:12px 14px}header,footer{display:flex;align-items:center;justify-content:space-between;padding:12px 14px}
 header{border-bottom:1px solid #c8d2e0}footer{position:fixed;bottom:0;left:0;right:0;border-top:1px solid #d5dee6}
 h2{margin:0;font-size:16px}small{color:#48576b;font-weight:600}span{color:#935714}
 p{font-size:14px;color:#48576b;margin:8px 0 15px}blockquote{margin:4px 0 14px;font:22px/1.35 Georgia,serif}
 textarea{width:100%;font:18px/1.5 system-ui;color:inherit;padding:10px;border-radius:6px;border:1px solid #7195c1;margin-top:5px}
 button{padding:12px 14px;border:1px solid #9aafc4;background:white;font:600 15px system-ui;color:inherit;border-radius:6px}
 button:last-child{background:#345785;color:white}mark{background:#deebff;color:#1d4a86}
 ${paired?'section{padding:12px;background:#f1f5fa;border-left:3px solid #345785;margin:12px 0 16px}p{margin:0}blockquote{margin:4px 0 6px}':'article{display:grid;grid-template-columns:1fr 1fr;gap:10px}textarea{height:168px}blockquote{background:#eef3fa;padding:10px;height:168px;overflow-wrap:anywhere}'}
 </style><header><b>‹ Catalog</b><small>3 of 8</small>〈　〉</header><main><h2>${e.key}　<span>Draft</span></h2>
 ${paired?'':'<p>'+e.note+'</p>'}<article><section><small>English</small><blockquote>${e.source.replace(/\{\w+\}/g,'<mark>$&</mark>')}</blockquote>${paired?'<p>'+e.note+'</p>':''}</section><div><small>zh-Hant</small><textarea rows=2>${e.target}</textarea></div></article></main><footer><button>Save draft</button><button>Approve &amp; next →</button></footer>`)
 await shot(p,'frame-'+(paired?'stack':'columns'))
 }
})
