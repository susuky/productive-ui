const {host,shot,sample}=require('./host.cjs')
host(async open=>{
 const p=await open(320,480);
 const css='<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{background:#eeefe8;color:#142e2b;font:14px/1.4 system-ui;margin:10px}article{background:#fffefa;border:1px solid #c7d3ce;border-radius:8px;overflow:hidden;margin-bottom:8px}header,div,footer{padding:7px 10px}div{display:flex;align-items:center;gap:8px;border-top:1px solid #d7dfdb}span{flex:1}small{font-size:12px;display:block;color:#4e665d}code{font-size:13px;font-weight:bold}button{font:bold 14px system-ui;color:#096550;background:white;padding:0 9px;border:1px solid #7ca69b;border-radius:6px;height:44px}b{font-size:16px;margin-right:6px}header{background:#f5f7f1}em{font:600 13px system-ui;color:#096550;float:right}footer{color:#465c54;font-size:13px;border-top:1px dashed #c7d3ce}i{font:600 12px system-ui;background:#eedda0;padding:3px 4px;border-radius:3px}h1{font-size:21px}</style>';
 for(const a of [true,false]){
 let html='<h1>Loans · Jamie Park</h1>';
 for(const l of sample.loans.filter(l=>['M-001','M-007'].includes(l.memberId))){
 const m=sample.members.find(m=>m.id===l.memberId);
 html+='<article>';
 const person='<b>'+m.name+'</b> <code>'+m.id+'</code>';
 if(a)html+='<header><em>'+l.id+'</em>'+person+'<small>Out Dec '+l.borrowedOn.slice(-2)+' · Due Dec '+l.dueOn.slice(-2)+' &nbsp; · &nbsp; '+l.items.filter(i=>!i.returnedOn).length+' of '+l.items.length+' out</small></header>';
 for(const i of l.items){const tool=sample.assets.find(t=>t.id===i.assetId);
 const action=i.returnedOn?'<small>✓ Returned<br>Dec 12</small>':'<button>Return</button>';
 html+=a?'<div><i>'+tool.id+'</i><span>'+tool.name+'</span>'+action+'</div>':'<div><span><b>'+tool.name+'</b><br><code>'+tool.id+'</code> · '+l.id+'<small>'+m.name+' · '+m.id+'<br>Due '+l.dueOn+'</small></span>'+action+'</div>';}
 if(l.note)html+='<footer>'+l.note+'</footer>';html+='</article>'}
 await p.setContent(css+html);await shot(p,a?'slip':'units');
 }
},'input/product')
