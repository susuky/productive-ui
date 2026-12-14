import {run,fixtures} from './harness.mjs';
import {chromium} from 'playwright';
import {mkdtemp,rm} from 'node:fs/promises';
import assert from 'node:assert/strict';
await run(async (_,url)=>{
 const profile=await mkdtemp("output/cold-");
 const newBrowser=async()=> {
  const context=await chromium.launchPersistentContext(profile,{viewport:{width:320,height:480},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'en-US'});
  await context.route("**/*",r=>r.request().url().startsWith(url)?r.continue():r.abort());
  const page=context.pages()[0];page.setDefaultTimeout(3000);return [context,page]
 };
 let context,p;
 try {
  [context,p]=await newBrowser();await p.goto(url);await p.locator('#db-name.ready').waitFor();
  await p.locator('#toolbar input').setInputFiles(fixtures('sqlite'));await p.getByText('workshop.sqlite',{exact:true}).waitFor();
  await p.locator('#editor').fill("UPDATE bookings SET paid_twd=977 WHERE booking_id=101;");
  await p.locator('#execute').tap({position:{x:4,y:18}});
  await p.locator('#editor').fill('SELECT paid_twd FROM confirmed_roster WHERE workshop_id=11 AND person_id=2;');
  await p.locator('#save-query').tap();await p.locator('#query-name').fill("Cold restart");
  await p.locator('#commit').tap();
  await p.locator('#more').tap();await p.locator('#remove').tap();
  await context.close();[context,p]=await newBrowser();await p.goto(url+"index.html");await p.locator('#db-name.ready').waitFor();
  console.log("Fresh process CSS viewport",await p.evaluate(()=>[innerWidth,innerHeight]));
  await p.locator('#undo').tap({position:{x:5,y:19}});
  assert.equal(await p.locator('#rename span').textContent(),"Cold restart");
  await p.locator('#execute').tap();assert.equal(await p.locator('#result td').innerText(),'977');
  console.log('PASS persistent browser close, reopen, undo deleted query and execute against uploaded database');
 }finally{await context?.close();await rm(profile,{recursive:true,force:true})}
});
