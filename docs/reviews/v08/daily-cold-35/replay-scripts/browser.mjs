import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import readline from 'node:readline';
import {enlargeText,observeEnlargedText,restoreText} from '../../skills/productive-ui/scripts/text-enlargement.mjs';
const dir='evidence/v08/daily-cold-35';
await fs.mkdir(dir,{recursive:true});
const inputs=JSON.parse(await fs.readFile(dir+'/original-inputs.json','utf8'));
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
let context=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
let page=await context.newPage();
const snap=async()=>await page.locator('body').ariaSnapshot();
const shot=async(name)=>{await page.screenshot({path:dir+'/'+name+'.png'});return dir+'/'+name+'.png';};
console.log('BROWSER_READY');
const lines=readline.createInterface({input:process.stdin});
for await(const line of lines){
 try{
  const req=JSON.parse(line);
  const result=await eval('(async()=>{'+req.code+'})()');
  const record={id:req.id,code:req.code,result,at:new Date().toISOString()};
  await fs.appendFile(dir+'/browser-log.jsonl',JSON.stringify(record)+'\n');
  console.log(JSON.stringify(record));
 }catch(error){const record={error:String(error),stack:error.stack,at:new Date().toISOString()};await fs.appendFile(dir+'/browser-log.jsonl',JSON.stringify(record)+'\n');console.log(JSON.stringify(record));}
}
await browser.close();
