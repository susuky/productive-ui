import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import {writeFileSync} from 'node:fs'
const browser=await chromium.launch({headless:true});
for (let [width,height,name] of [[1320,820,'desk'],[390,780,'mobile'],[320,524,'short']]){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<500,offline:true});const p=await ctx.newPage();
 p.setDefaultTimeout(2200);p.on('pageerror',e=>console.log('ERROR',e));
 await p.goto('file://'+process.cwd()+'/app/index.html');
 const snap=async suffix=>await p.screenshot({path:'check/'+name+suffix+'.png'});
 const audit=async suffix=>{
 let ui=await p.evaluate(auditInterface)
 const result=await new AxeBuilder({page:p}).analyze();
 writeFileSync('check/'+name+suffix+'.json',JSON.stringify({ui,axe:result.violations},null,1))
 console.log(name+suffix,JSON.stringify(ui.findings?.slice(0,3)).slice(0,570),result.violations.map(v=>[v.id,v.nodes[0].target]));
 }
 await snap('');console.log(await p.evaluate(()=>[editor.getValue().length,chapters.map(c=>c.title),editor.getCursor(),locationNow]));
 await audit('');
 if(width<500){await p.tap('#navigator');await snap('nav');await audit('nav')}
 await p.locator('#chapters button').nth(5).click();
 console.log('jump',await p.evaluate(()=>[editor.getCursor(),locationNow,out.scrollTop]));
 await p.click(width<500?'#quick':'#add');await p.fill('#name','Second round');await p.keyboard.press('Enter');
 await p.click('#readbutton');await snap('read');
 if(width<500)await p.tap('#navigator');await snap('marked');
 for(const opt of [2,{factor:2,includeRoot:false}]){
  await p.evaluate(enlargeText,opt);console.log(name,JSON.stringify(opt),await p.evaluate(()=>[document.documentElement.scrollWidth,places.scrollWidth,places.clientWidth,document.querySelector('header').scrollWidth]));
  await snap(opt===2?'big':'big2');await p.evaluate(restoreText)
 }
 await p.close()
}
await browser.close()
