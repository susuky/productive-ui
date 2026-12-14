const {run}=require('./desk.cjs');
run(async({p,tap,shot})=>{
 await tap('#switch');await p.fill('#query','3.5');await tap('[data-choose="C-008"]');
 await p.evaluate(()=>{
  let h=document.querySelector('.current'),top=document.querySelector('.liveTop');
  top.append(h.querySelector('.currentMeta'));h.append(top.querySelector('button'));
  document.querySelector('#go').append(Object.assign(document.createElement('small'),{textContent:'LX 3.5'}));
  document.querySelectorAll('.preview').forEach(row=>{
    let e=row.querySelector('.cueName');
    e.append(Object.assign(document.createElement('small'),{textContent:row.querySelector('button').dataset.edit}));
  });
 });
 await p.addStyleTag({content:`
 #caller{overflow:hidden}
 .controls{order:3; padding:8px 12px 10px; background:#12171d}
 #go small{font-size:16px;border-left:1px solid #388666;padding-left:9px}
 .live{padding:10px 14px 6px;overflow:auto;flex:1}
 .liveTop{gap:9px}
 .currentMeta{margin-left:auto;display:flex;gap:9px;align-items:center;border:none;padding:0}
 .current{margin:5px 0 8px;justify-content:space-between}
 .current button{font-size:13px;background:transparent;min-height:44px;padding:0 9px}
 .following{min-height:0;max-height:37%;padding:9px 12px 0 14px;overflow:auto}
 .preview,.preview + .preview{display:grid;grid-template-columns:74px minmax(0,1fr) 44px;gap:5px;padding:4px 0}
 .preview .cueName{font-size:15px}
 .cueName small{display:block;margin-top:3px;font:12px var(--mono);color:var(--dim)}
 .following h3,.details dt{font-size:12px}
 .details{grid-template-columns:auto 1fr;gap:7px 10px}
 .details dt:not(:first-child){margin:0}
 .details dt{padding-top:4px}
 `});
 await shot('trial-columns');
 await p.addStyleTag({content:`
 .details{display:block}
 .details dt:not(:first-child){margin-top:4px}
 .details dt{padding:0 0 1px}
 .details dt:nth-child(5){float:left;margin:8px 8px 0 0}
 .note{margin-top:5px}
 .preview,.preview + .preview{grid-template-columns:71px 1fr 44px}
 .preview .cueName small{display:none}
 .preview .cueName{align-self:start;margin-top:3px}
 .previewText{padding-left:9px;border-left:1px solid #404b58}
 `});
 await shot('trial-stack');
},'input/product',[[320,480]]);
