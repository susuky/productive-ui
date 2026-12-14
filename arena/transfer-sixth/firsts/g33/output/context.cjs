const assert=require('node:assert/strict');
require('./runtime.cjs')(async(make,url)=>{
  for(const [w,h] of [[1440,900],[390,640],[320,480]]){
    const {p,ctx,hit,shot,phone}=await make(w,h);
    await p.waitForTimeout(300);
    const matrix=async()=>p.locator('#review .svg-pan-zoom_viewport').getAttribute('transform');
    if(!phone){
      for(let i=0;i<2;i++){
        if(i===1){await hit('#plus');await p.waitForTimeout(220)}
        await p.mouse.move(700,235);await p.mouse.down();await p.mouse.move(815,280,{steps:9});await p.mouse.up();await p.waitForTimeout(160);
        const prev=await matrix();await hit('#toggle-btn');await p.waitForTimeout(200);await hit('#toggle-btn');await p.waitForTimeout(200);
        const next=await matrix();
        const matrixParts=s=>s.slice(7,-1).split(',').map(Number);
        const difference=matrixParts(prev).map((x,i)=>Math.abs(x-matrixParts(next)[i]));
        console.log(w,'pan preservation',prev,next,Math.max(...difference));
        assert(Math.max(...difference)<0.1);
      }
    }
    await p.evaluate(()=>GraphvizOnline.editor.session.setValueAndRenderGraphImmediately('digraph "graph" { "very_long_node_id_123456789012345678901234567890" [shape=plaintext,label="An unusually long label with words"]; "very_long_node_id_123456789012345678901234567890" -> { p q r s t u v w x y z }; }'));
    await p.waitForTimeout(300);await shot(process.argv[2]+'-long');
    console.log(w,'overflow',await p.evaluate(()=>['body','#top','#review-pane','#details','#connections','#nodebar'].map(s=>{const el=document.querySelector(s);return [s,el.clientWidth,el.scrollWidth,el.clientHeight,el.scrollHeight]})));
    await hit('#choose');await shot(process.argv[2]+'-picker');await hit('#list .close');
    if(phone)await hit('#toggle-btn');
    await shot(process.argv[2]+'-dot');
    await ctx.close();
  }
});
