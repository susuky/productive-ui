import { chromium } from 'playwright';
import { mkdir,writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
const phase=process.argv[2]||'baseline';
const out=resolve('docs/discoverability',phase);await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const report={observedAt:new Date().toISOString(),browser:browser.version(),method:'Actual Google Search in fresh unsigned browser context. Region/language are query parameters; network geolocation is not inferred.',queries:[]};
try {
for(const [id,query] of [['brand','productive-ui'],['category','productive ui skill']]){
 const context=await browser.newContext({viewport:{width:1440,height:1000},locale:'en-US',timezoneId:'Asia/Taipei'});const page=await context.newPage();
 const url='https://www.google.com/search?'+new URLSearchParams({q:query,hl:'en',gl:'tw',pws:'0',num:'10'});const item={query,requestUrl:url,locale:'en-US',regionParameter:'tw',personalizationParameter:'pws=0',signedIn:false};
 try {
  const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForTimeout(1200);item.status=response?.status();item.finalUrl=page.url();item.title=await page.title();
  const body=await page.locator('body').innerText();item.challenge=/unusual traffic|not a robot|captcha/i.test(body)||page.url().includes('/sorry/');
  item.consent=/Before you continue to Google/.test(body);
  await page.screenshot({path:resolve(out,id+'.jpg'),quality:85,type:'jpeg'});await writeFile(resolve(out,id+'.html.txt'),await page.content());await writeFile(resolve(out,id+'.txt'),body);
  item.headingLinks=await page.locator('h3').evaluateAll(nodes=>nodes.map(n=>{const a=n.closest('a');return {title:n.innerText,url:a?.href||null};}).filter(x=>x.url));
  item.result='unclassified';
  if(item.challenge)item.result='challenge; no rank observed';else if(item.consent)item.result='consent page; no rank observed';else item.result='SERP captured; headings require native-image confirmation before organic ranking';
 }catch(e){item.error=String(e);item.result='navigation failed; no rank observed';}
 report.queries.push(item);await context.close();
}
}finally{await browser.close();await writeFile(resolve(out,'google-serp.json'),JSON.stringify(report,null,2)+'\n');}
console.log(JSON.stringify(report,null,2));
