import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const out='evidence/v08/plain-brief-photo-initial';
const notes=[];
try {
 for(const size of [{width:1440,height:1000},{width:390,height:844},{width:390,height:480}]){
  const c=await browser.newContext({viewport:size,deviceScaleFactor:1});const p=await c.newPage();const errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.goto('http://127.0.0.1:5840/studies/plain-brief-photo/initial/app/');
  await p.waitForSelector('.project-row');await p.screenshot({path:out+'/first-render-'+size.width+'x'+size.height+'.png',fullPage:true});
  notes.push({viewport:size,title:await p.title(),projects:await p.locator('.project-row').count(),horizontalOverflow:await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),errors});
  if(size.width<760){await p.locator('.project-row').first().click();await p.screenshot({path:out+'/first-active-'+size.width+'x'+size.height+'.png',fullPage:true});}
  await c.close();
 }
 await fs.writeFile(out+'/first-render-results.json',JSON.stringify(notes,null,2));console.log(JSON.stringify(notes,null,2));
}finally{await browser.close();}
