import {run} from './lab.mjs';
await run(async open=>{
  const p=await open();
  await p.locator('#sample').tap();
  await p.waitForSelector('li');
  await p.evaluate(()=>{
    const state=JSON.parse(localStorage.getItem('checkin-desk/v1'));
    for (const memo of document.querySelectorAll('.memo:not([hidden])')){
      const ticket=memo.closest('li').querySelector('b').textContent;
      const notes=state.attendees.find(a=>a.ticket===ticket).notes;
      memo.lastChild.remove(); const text=document.createElement('span');text.textContent=notes;
      memo.append(text);
    }
  });
  await p.addStyleTag({content:'.memo {align-items:flex-start;white-space:pre-wrap}.memo span {font-size:.82rem;line-height:1.5}.memo svg {margin-top:1px}@media(min-width:1081px){.info {row-gap:2px}.memo span {white-space:normal}}'});
  for(const width of [320,390,1366]){
    await p.setViewportSize({width,height:width===320?568:800});
    await p.screenshot({path:'output/notes'+width+'.png'});
  }
});
