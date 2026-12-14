import {withSite,current} from './context.mjs'
await withSite(async({pageFor})=>{
 const p=await pageFor(320,480)
 const entry=(await current(p)).entries[3]
 const {key,source,target,note}=entry
 for(const compact of [false,true]){
 const phrase=source.replace(/(\{\w+\})/g,'<b>$1</b>')
 const compare=compact ? '<aside><div>English<br>'+phrase+'</div><div>zh-Hant<br>'+target+'</div></aside><label>Translation<textarea>'+target+'</textarea></label>' : '<article><div>'+phrase+'</div>'+note+'</article><label>Traditional Chinese<textarea>'+target+'</textarea></label><p style="color:#246753">✓ Both placeholders match</p>'
 await p.setContent(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>
 body{margin:0;color:#202e3e;font:14px/1.38 system-ui,sans-serif}main{padding:14px}header,footer,section{display:flex;align-items:center;gap:6px}header,footer{padding:10px 12px;background:#f1f5fa;justify-content:space-between}header{color:white;background:#233d62}header button{background:inherit;border-color:#7186a2}button{background:white;padding:7px 9px;font:inherit;border:1px solid #b8c7d3;border-radius:6px;min-height:40px;color:inherit}article{color:#4d5a6a}aside{display:grid;grid-template-columns:1fr 1fr;gap:6px}div{color:#203651;font:21px/1.5 Georgia,serif;margin:12px 0 5px}b{color:#275898;background:#e5edfb;font:600 16px/1.5 monospace}textarea{font:17px/1.4 system-ui;box-sizing:border-box;width:100%;display:block;border:2px solid #345785;border-radius:6px;padding:10px;margin-top:6px;height:83px}label{display:block;margin-top:15px}footer{position:fixed;bottom:0;left:0;right:0}footer button:last-child{flex:1;background:#345785;color:white}section span{color:#8a5100;margin-left:auto}section{font-weight:600}</style>
 <header><strong>Review · 3 of 8</strong><button>↶</button><button>Skip →</button><button>×</button></header>
 <main><section>${key}<span>◐ Draft</span></section>${compare}</main>
 <footer><button>‹</button><button>Save draft</button><button>Approve & next</button></footer>`)
 await p.screenshot({path:'output/option-'+(compact?'b':'a')+'.png'})
 }
})
