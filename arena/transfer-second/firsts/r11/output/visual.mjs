import {test} from './browser.mjs';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import {AxeBuilder} from '@axe-core/playwright';
import {writeFile} from 'node:fs/promises';
await test(async client=>{
 const p=await client();
 const dir=process.argv[2]||'first';
 const audit=async name=>{
  const a=await p.evaluate(auditInterface);
  const b=(await new AxeBuilder({page:p}).analyze()).violations;
  await writeFile('output/'+dir+name+'.json',JSON.stringify({a,b},null,2));
  console.log(name, a.findings?.length||0,JSON.stringify(a.findings?.slice(0,1)).slice(0,250),b.map(x=>[x.id,x.nodes[0].target]));
 };
 for(let [width,height] of [[1280,800],[390,690],[320,568]]){
  await p.setViewportSize({width,height});
  const shot=async n=>p.screenshot({path:'output/'+dir+n+width+'.jpg',quality:60});
  await shot('main');await audit('main'+width);
  const button=p.locator('#lane-1-5');await button.click();await shot('edit');await audit('edit'+width);
  await p.click('#move');await shot('pick');await audit('pick'+width);
  await p.click('#close');
  await p.evaluate(()=>window.scrollTo(0,0));
  for(let mode of [2,{factor:2,includeRoot:false}]){
    await p.evaluate(enlargeText,mode);
    const over=await p.evaluate(()=>[document.body.scrollWidth,document.documentElement.clientWidth,Array.from(document.querySelectorAll('button,.lane,.who,.bar,.time')).filter(e=>e.clientWidth&&e.scrollWidth-e.clientWidth>2).map(e=>e.className||e.id).slice(0,5)]);
    console.log('2x',width,mode,over);await shot(mode===2?'root':'fixed');await p.evaluate(restoreText);
  }
 }
});
