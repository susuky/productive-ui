import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {open,done,work} from '../../../scripts/work-products/helpers.mjs';
const records=[];
try{
 for(const [width,height] of [[390,844],[320,568]]){
 const p=await open('fairshare',width,height);await p.locator('[data-sample]').tap();await p.locator('#jump').tap();
 const record={width,height,url:p.url(),browser:p.context().browser().version(),before:await p.locator('.person b').allTextContents()};
 await p.context().setOffline(true);
 try{await p.reload();record.after=await p.locator('.person b').allTextContents();assert.deepEqual(record.after,['$13.87','$12.88','$13.75']);record.passed=true;}
 catch(e){record.passed=false;record.error=e.message;await p.screenshot({path:work+'/fair-hash-'+width+'.jpg'});}
 records.push(record);await p.context().close();
 }
}finally{await writeFile(work+'/fair-hash.json',JSON.stringify(records,null,2)+'\n');await done();}
console.log(JSON.stringify(records,null,2));if(records.some(r=>!r.passed))process.exitCode=1;
