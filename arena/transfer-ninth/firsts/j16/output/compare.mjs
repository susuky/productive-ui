import {run} from './tools.mjs';
import {readFile} from 'node:fs/promises';
await run(async open=>{
  for(const name of ['original','tighter']){
    for(const [w,h] of [[320,480],[390,640]]){
      const p=await open(w,h);
      await p.locator('.stripe').first().waitFor();
      if(name==='tighter'){
        await p.addStyleTag({content:await readFile('output/mobile.css','utf-8')});
        await p.evaluate(()=>document.querySelector('.facts').append(document.querySelector('#zoom')));
      }
      for(const action of ['continue','correct']){
        await p.locator('#stripe-5 .pick').tap();
        await p.locator('[data-code=M15]').tap();
        await p.waitForTimeout(210);
        if(action==='continue')await p.screenshot({path:'output/'+name+w+'.png'});
        console.log(name,w,action,await p.evaluate(()=>({scroll:scrollY,rowTop:document.getElementById('stripe-5').getBoundingClientRect().top,undo:document.getElementById('undo').getBoundingClientRect().top,warp:document.getElementById('sample').getBoundingClientRect().top})));
        if(action==='continue'){
          await p.locator('#stripe-5 [data-act=inc]').tap();
          console.log('ends',await p.locator('#stripe-5 input').inputValue());
          await p.locator('#undo').tap();
          await p.locator('#undo').tap();
        }else {
          await p.locator('#undo').tap();
          console.log('after undo',await p.locator('#stripe-5').innerText());
        }
      }
      await p.context().close()
    }
  }
});
