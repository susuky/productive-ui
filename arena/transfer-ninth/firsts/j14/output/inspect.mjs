import {run,write} from './env.mjs';
await run(async open=>{
  for(const width of [1440,390,320]){
    const p = await open(width);
    await p.locator('#review:enabled').waitFor();
    const shot = async name=>{
      await p.waitForTimeout(250);
      await p.screenshot({path:'output/'+name+'-'+width+'.png'});
      console.log(name,await p.evaluate(()=>[innerWidth, document.documentElement.scrollWidth, document.activeElement.id, ...['#detail .paper','#target','#approve'].map(sel=>{
        let x=document.querySelector(sel);
        return [x.offsetWidth,x.clientHeight,x.scrollHeight,Math.round(x.getBoundingClientRect().bottom)];
      })]));
    };
    await shot('catalog');
    if(width===1440) await p.keyboard.press('r');else await p.tap('#review');
    await shot('review');
    const click=sel=>width===1440?p.click(sel):p.tap(sel);
    await click('#approve');
    await click('#skip');
    await p.fill('#target','第 {index} 站');
    await click('#approve');
    await shot('error');
  }
});
