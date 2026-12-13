require('./browser.cjs')(async({page:p,sample})=>{
 const people=sample.attendees.filter(a=>['p002','p009','p003','p011'].includes(a.id));
 await p.setViewportSize({width:660,height:540});
 await p.setContent(`<!doctype html><html lang="zh-Hant"><meta charset=utf-8><style>
 body{display:flex;gap:20px;margin:0;font:16px "Noto Sans CJK TC",system-ui;background:#f2f5f8;color:#162d47}
 section{width:320px}h1{font-size:21px;padding:0 12px}aside{padding:8px 12px;background:#1a498b;color:#fff}article{display:flex;align-items:center;gap:10px;padding:14px 12px;background:white;border-bottom:1px solid #d9e0e8}
 strong{font-size:16px}span{font-weight:600;border-right:1px dashed #9db3cd;padding-right:11px;font:700 16px monospace;text-align:center;color:#214b82}div{flex:1}small{display:block;margin-top:3px;color:#506579;font:13px "Noto Sans CJK TC"}button{font:600 15px "Noto Sans CJK TC";background:#2057be;color:white;border:0;border-radius:8px;padding:12px 14px}i{font:14px monospace;color:#31517c}
 </style>`+[0,1].map(i=>'<section><h1>'+sample.event+'</h1><aside>全部場次　　未報到</aside>'+people.map(a=>'<article>'+(i?'<span>'+a.ticket+'<small>'+a.session+'</small></span>':'')+'<div><strong>'+a.name+'</strong>'+(!i?'　<i>'+a.ticket+'</i>':'')+'<small>'+(!i?a.session+'・':'')+a.organization+'</small></div><button>報到</button></article>').join('')+'</section>').join(''));
 await p.screenshot({path:'output/compare.png'})
})
