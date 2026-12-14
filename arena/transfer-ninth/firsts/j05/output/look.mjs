import {run,snap} from './browser.mjs';
await run(async visit=>{
  await Promise.all([[1440,900],[390,640],[320,480]].map(async([w,h])=>{
    const p=await visit(w,h);
    await snap(p,'catalog'+w);
    await p.locator('#review')[w===1440?'click':'tap']();
    await snap(p,'review'+w);
    await p.click('#skip');await p.click('#skip');
    await snap(p,'stop'+w);
    await p.fill('#target','第 {total} 站。');
    await p.click('#approve');
    await snap(p,'problem'+w);
    console.log(w,await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('dialog').clientHeight,document.querySelector('.sheet').scrollHeight,document.querySelector('.sheet').clientHeight]));
  }));
});
