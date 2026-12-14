import {run,json} from './env.mjs';
await run(async open=>{
  const p=await open(320);
  const item=(await json('site/catalogs/zh-Hant.json')).entries[3];
  for(const compact of [false,true]){
    await p.setContent(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>
    *{box-sizing:border-box}body{margin:0;color:#153249;font:14px/1.45 system-ui}header,section,footer,nav{display:flex;justify-content:space-between;gap:6px;align-items:center}header{background:#163652;color:white;padding:12px}main{padding:14px;height:calc(100dvh - 48px);display:flex;flex-direction:column}h2,p{margin:8px 0}section{font:14px monospace}em{color:#805315;font:600 13px system-ui}p{color:#526679}label{font-weight:600}strong{background:#d1e7f2;color:#184775;font:600 16px monospace}article{margin:14px 0;padding:12px;background:#f0f4f6}blockquote{margin:6px 0;font:20px/1.4 Georgia,serif}textarea{margin:6px 0;padding:12px;width:100%;font:18px/1.5 system-ui;border:2px solid #266b9a;border-radius:6px;resize:none}button{color:inherit;background:white;min-height:44px;border:1px solid #adbdcc;border-radius:7px;flex:1;font:600 14px system-ui}button:last-child{background:#244f7d;color:white}nav{margin-top:auto}footer{margin-top:8px}
    ${compact?'article{background:white;border-left:2px solid #adc6dc;padding:0 0 2px 8px}strong{border-bottom:1px solid #4a89aa}textarea{margin:2px 0}blockquote{font:600 17px/1.4 system-ui}':'label{display:block;margin:0 0 5px}article{border-radius:6px}'} 
    </style><header><span>‹ Catalog</span><b>3 of 8</b><span>↶ Undo</span></header>
    <main><section>${item.key}<em>Draft</em></section>
    ${compact?'':'<p>'+item.note+'</p>'}
    <article><label>English</label><blockquote>${item.source.replace(/\{\w+\}/g,'<strong>$&</strong>')}</blockquote>${compact?'<p>'+item.note+'</p>':''}</article>
    <section><label>繁體中文</label><em>Clear</em></section><textarea rows="${compact?3:2}">${item.target}</textarea>
    <nav>‹ Previous <span>5 left</span> Skip ›</nav>
    <footer><button>Save draft</button><button>Approve →</button></footer></main>`);
    await p.screenshot({path:'output/proposal-'+compact+'.png'});
  }
});
