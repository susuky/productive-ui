import {run,dims,fixtures,shot} from './harness.mjs';
import assert from "node:assert/strict";
await run(async (open,url)=>{
 for(const [i,size] of dims.entries()){
  const p=await open(size,'#fixtures/workshop.'+(i===1?'sql':'sqlite'));
  const editor=p.locator('#editor'), result=p.locator('#result');
  console.log(await p.locator('#status').innerText(),await result.innerText());
  assert.match(await result.innerText(),/Alex Lin/);
  await editor.fill('select name, email from people order by person_id;\nselect 29;');
  await p.keyboard.press('Control+Home');await p.keyboard.press("Shift+End");await p.keyboard.press("Control+Enter");console.log('Selection',await p.evaluate(()=>getSelection().toString()),await p.locator('#status').innerText());
  await shot(p,'original-'+size[0]);
  await p.locator('#show-tables').click();await result.getByText('bookings').click();assert.match(await result.innerText(),/paid_twd/);
  if(i===0){
   for(const type of ['sql','sqlite']){
    await p.locator('#toolbar input').setInputFiles(fixtures(type));await p.getByText('workshop.'+type,{exact:true}).waitFor();console.log('File',type,await p.locator('#status').innerText());
   }
   await p.locator('#toolbar a[href="settings.html"]').click();console.log('Settings',await p.title());
  }
 }
},'input/product');
