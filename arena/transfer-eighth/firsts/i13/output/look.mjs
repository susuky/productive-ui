import {test,shot,viewports} from './base.mjs';
await test(async make=>{
  for(const dims of viewports){
    const p=await make(dims);
    await shot(p,'first'+dims[0]);
    const inspect=()=>p.evaluate(()=>Array.from(document.querySelectorAll('#board,#list,.sign,.pair,.keys,.row,.tools,main,body')).filter(el=>el.scrollWidth>el.clientWidth+1||el===document.querySelector('#board')).map(el=>[el.id||el.className,el.clientWidth,el.scrollWidth,el.clientHeight,el.scrollHeight]));
    console.log('Sheets',await p.evaluate(()=>[document.styleSheets.length, document.styleSheets[0]?.cssRules?.length,getComputedStyle(document.body).backgroundColor]));console.log('Base',await inspect());
    if(dims[0]<900)await p.locator('#switch').tap();
    await p.locator('#search').fill('12');
    if(dims[0]===320)await shot(p,'firstSheet');
    await p.locator('[data-jump="17"]').click();
    await shot(p,'firstHit'+dims[0]);
    console.log('Hit',await inspect());
    await p.locator('.current button.edit').click();
    if(dims[0]===320)await shot(p,'firstEditor');
    await p.context().close();
  }
});
