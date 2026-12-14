import {run,zh,snap} from './browser.mjs';
await run(async visit=>{
  const p=await visit(320,480);
  await p.setContent(`<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>
    *{box-sizing:border-box}body{margin:0;color:#1a3248;font:14px/1.35 "Noto Sans";background:#f4f6f8}
    header,footer,section,nav{display:flex;align-items:center;gap:6px;justify-content:space-between;}
    header{padding:4px 12px;border-bottom:1px solid #d8dee5}
    .row{margin:12px;border-radius:8px;padding:12px;background:white;border:1px solid #d8dee5}
    article {padding:0 12px;background:white;height:calc(100dvh - 54px);display:flex;flex-direction:column}
    nav{padding:4px 0}
    label{display:block;margin-top:18px}
    textarea{font:17px "Noto Sans";padding:8px;width:100%;border:1px solid #38659f;border-radius:6px}
    button{min-height:40px;padding:5px;min-width:40px;background:white;border:0;color:inherit;font:inherit;border-radius:6px;}
    span{color:#835500;font-size:13px}
    p{color:#48607a;margin:5px 0}
    blockquote{margin:0;font:22px/1.35 "Noto Serif";}
    mark{font:18px/1.4 "Noto Sans";color:#244e87;background:#e1edff}
    footer{margin-top:auto;padding:6px 0}
    footer button:last-child{background:#2b548e;color:white;padding:6px 12px}
    .row blockquote{font:18px "Noto Sans";margin:10px 0;padding:10px;background:#f4f6f8}
    .row footer{margin-top:12px}
  </style><header><button>‹ Catalog</button><b>zh-Hant</b><button>↶</button><button>↷</button></header><article></article>`);
  for(const [name,e] of [['frame-compact',true],['frame-plate',false]]){
    await p.evaluate(({entry,e})=>{
      const el=document.querySelector('article');el.className=e?'row':'';
      el.innerHTML='<nav><b>'+entry.key+'</b><span>Draft</span> 3 of 8</nav>'+(e?'<p>'+entry.note+'</p>':'')+
        '<blockquote>'+entry.source.replace(/\{\w+\}/g,'<mark>$&</mark>')+'</blockquote>'+
        (e?'':'<p>'+entry.note+'</p>')+
        '<label>Translation<textarea rows="2">'+entry.target+'</textarea></label>'+
        (e?'':'<p>Visitor · 第 2 站，共 3 站</p>')+
        '<footer><button>‹</button><button>Skip</button><button>Save draft</button><button>Approve →</button></footer>';
    },{entry:zh.entries[3],e});
    await snap(p,name);
  }
});
