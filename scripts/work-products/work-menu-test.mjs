import assert from 'node:assert/strict';
import {browser,productOrigin,done} from './helpers.mjs';
try {
 for(const [width,height] of [[390,844],[320,568],[390,640],[320,480]]) {
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:true});
  const page=await ctx.newPage();
  await page.goto(productOrigin+'/work/');
  await page.evaluate(()=>document.fonts.ready);
  const files=page.getByLabel('Files for Court Score',{exact:true});
  await files.evaluate(e=>e.scrollIntoView({block:'end',behavior:'instant'}));
  await files.tap();
  await page.waitForFunction(()=>document.querySelector('#court-score details').open);
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  for(const name of ['Brief','Sample','Source','Checks','License']) {
   const hit=await page.getByLabel(name+' for Court Score',{exact:true}).evaluate(e=>{
    const r=e.getBoundingClientRect();
    return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
   });
   if(!hit)console.log('Failed target',await page.getByLabel(name+' for Court Score',{exact:true}).evaluate(e=>{const r=e.getBoundingClientRect();return {rect:r.toJSON(),at:document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.outerHTML,menu:e.parentElement.outerHTML,viewport:[innerWidth,innerHeight]}}));
   assert(hit,width+'×'+height+' '+name+' can be tapped');
  }
  const title=page.locator('#court-score h2');
  const primary=page.locator('#court-score .work-caption span');
  for(const loc of [title,primary])assert(await loc.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}),width+'×'+height+' title and Open app remain reachable');
  await primary.tap();
  await page.waitForURL('**/apps/court-score/');
  assert(await page.getByRole('button',{name:'New match',exact:true}).isVisible());
  await ctx.close();
  console.log('Work bottom menu and Open app passed',width,height);
 }
} finally {await done();}
