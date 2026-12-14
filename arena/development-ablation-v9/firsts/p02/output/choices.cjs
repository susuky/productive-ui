const {run}=require('./run.cjs');
run(async({loc,page,tap,shot})=>{
 for (const mode of ['A','B']){
 for(const next of ['continue','correct']){
  await page.evaluate(()=>localStorage.clear()); await page.reload();
  await page.addStyleTag({content:`
  .title{padding-block:5px}
  .filters{margin-bottom:8px}
  #message{display:none}
  .drawing{display:flex}
  .drawing svg{width:24px;height:24px}
  .item{gap:6px}
  tr{gap:4px}
  .note{padding-block:2px 4px}
  .person{padding-top:8px}
  .loanId{padding-top:8px}
  .person .memberId{margin-top:0}
  .tools .item{min-height:51px}
  `+(mode==='A'?`
  tr{grid-template-columns:1fr auto}
  .person{grid-area:1/1}
  .loanId{grid-area:2/1;padding-top:0;}
  .out{grid-area:2/1}
  .due{grid-area:1/2;padding-top:8px}
  .loanId{grid-area:2/2}
  .note{border-top:1px solid #d4ddd6}
  .title h1{font-size:1rem}
  `:`
  .person,.loanId{padding-bottom:4px}
  .note{padding-left:7px;border-left:2px solid #e3bb60;margin-bottom:3px}
  .title h1{font-size:.87rem}
  .title h1 small{font-size:.8rem}
  .title{border-bottom:1px solid #ccd8d2;margin-bottom:5px}
  tr{background:linear-gradient(#e9eee8 35px,#fff 35px)}
  `)});
  await page.evaluate((mode)=>{
    const msg=document.querySelector("#message"),title=document.querySelector(".title h1");
    new MutationObserver(()=>{title.replaceChildren(mode==='A'?msg.textContent:msg.textContent.split(' · ')[0]); if(mode==='B'){let el=document.createElement('small');el.textContent=msg.textContent.split(' · ').slice(1).join(' · ');title.append(el)}}).observe(msg,{childList:true})
  },mode);
  await tap(loc('[data-loan=L-008] .return').first());
  await loc('[data-loan=L-008] .back').waitFor();
  if(next==='continue') await shot('candidate-'+mode+'-partial');
  await tap(next==='continue'?'[data-loan=L-008] .return':'#undo');
  await loc('[data-loan=L-008] .back').waitFor({state:'detached'}); await shot('candidate-'+mode+'-'+next);
 }
 }
},[[320,480]]);
