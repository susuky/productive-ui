import {run,sizes} from './run.mjs'
await run(async(open,url)=>{
 const p=await open(sizes[2])
 const sample=await p.evaluate(async()=> (await (await fetch('catalogs/zh-Hant.json')).json()).entries[3])
 const {key,source,target,note}=sample
 await p.setContent(`<meta name="viewport" content="width=device-width,initial-scale=1">
 <style>
 body {font:14px/1.4 system-ui;color:#20344d;margin:0} header,footer,nav{display:flex;align-items:center;justify-content:space-between;gap:8px}
 header{padding:14px;background:#e8edf6;font-size:16px} article{padding:14px}
 nav{font-size:14px} small{font-size:13px;color:#73460b;background:#ffedce;border-radius:4px;padding:3px 6px} b{font-size:13px}
 section{padding:14px;background:#f1f4f7;margin:14px 0 0} p{margin:0 0 5px;font-size:20px;font-weight:550}
 span{color:#425971;display:block;margin-bottom:6px} textarea{width:100%;padding:10px;font:18px system-ui;border:1px solid #738797;border-radius:5px}
 aside{padding:14px 0} em{font-style:normal} button{font:600 14px system-ui;padding:12px;flex:1;background:#f7f8fa;border:1px solid #c5cbd7;border-radius:5px} button:last-child{background:#315d92;color:white}
 .pair section{background:none;padding:0;margin-top:20px} .pair em{color:#22558d;background:#e8f2ff;border-radius:3px;padding:2px 3px} .pair p{line-height:1.65} .pair aside{padding:10px 0 14px} .pair textarea{border:2px solid #2b619d;padding:14px 10px}
 </style>
 <header>‹ Entries <strong>Beacon House</strong> <b>↶ &nbsp; ↷ </b></header>
 <article><nav><small>Draft</small>${key}<b>‹ &nbsp; 3 / 8 &nbsp; ›</b></nav><section><span>English</span><p>${source.replace(/\{\w+\}/g,'<em>$&</em>')}</p>${note}</section><aside><span>Traditional Chinese</span><textarea rows=3>${target}</textarea></aside><footer><button>Save draft</button><button>Approve →</button></footer></article>`)
 await p.screenshot({path:'output/stack.png'})
 await p.locator('body').evaluate(n=>n.className='pair')
 await p.screenshot({path:'output/paired.png'})
},'input/inputs')
