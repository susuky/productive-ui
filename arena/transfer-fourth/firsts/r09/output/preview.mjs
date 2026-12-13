import {check,shot} from "./serve.mjs";
await check(async({page:p})=>{
 const info = async()=>console.log(await p.evaluate(()=>({width:innerWidth,height:innerHeight,el:document.body.scrollHeight,sw:document.body.scrollWidth,zoom:venueMap.getZoom(),center:venueMap.getCenter(),map:venueMap.getSize(),markers:[...document.querySelectorAll('.badge')].map(n=>[n.title.slice(0,5),n.getBoundingClientRect().x,n.getBoundingClientRect().y])})));
 await shot(p,"cold");await info();
 await p.click('#example');
 await p.waitForSelector('.record');
 await shot(p,'desk');await info();
 await p.locator('.badge').nth(2).click();
 await shot(p,'editor');
 await p.click('#cancel');
 await p.click('#home');
 await p.click('#export');
 await shot(p,'whole');await info();await p.keyboard.press('Escape');
 for(const [width,height] of [[390,844],[320,568]]) {
  await p.setViewportSize({width,height});await p.waitForTimeout(160);await shot(p,'phone'+width);await info();
  await p.locator('.badge').nth(3).click();await shot(p,'edit'+width);await p.click('#cancel');
 }
});
