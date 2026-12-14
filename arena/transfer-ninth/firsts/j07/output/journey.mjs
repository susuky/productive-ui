import {run,desktop,phone,tiny,shot} from './testkit.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import original from '../input/inputs/breakwater.json' with {type:'json'}
import dusk from '../input/inputs/dusk.json' with {type:'json'}
import {lengthCm} from '../site/model.js';
const v=process.argv[2]||'test';
const action=n=>'[data-act="'+n+'"]:visible';
const validate=(p)=>p.locator('#row-0').waitFor();
async function download(p,path){
 const save=p.waitForEvent('download');
 await p.locator(action('export')).first().click();
 const file=await save;await file.saveAs('output/'+v+'-'+path+'.json')
 return JSON.parse(fs.readFileSync('output/'+v+'-'+path+'.json'))
}
const load=async(p,path)=>{const chooser=p.waitForEvent('filechooser');await p.locator(action('import')).first().click();await (await chooser).setFiles(path)};
await run(async open=>{
 for(const [name,dims] of Object.entries({desktop,tiny,phone})){
  try{
  const p=await open(dims);await validate(p);
  const mobile=name!=='desktop',tap=async(s)=>mobile?p.locator(s).first().tap():p.locator(s).first().click();
  const fire=n=>tap(action(n)),item=(i,a)=>tap('#row-'+i+' '+action(a)),change=async(i,a)=>{if(mobile)await item(i,'options');await tap((mobile?'dialog ':'#row-'+i+' ')+action(a))};
  const count=async i=>Number(await p.inputValue('#ends-'+i)); const clickMenu=async()=>{if(mobile)await fire('menu')};
  const title=async n=>p.locator('.job:visible').filter({hasText:n}).waitFor();
  assert.match(await p.locator('#inventory').textContent(),/Short 3.20/);
  console.log(name,'original metrics',await p.locator('#stats').innerText());
  if(!mobile){
   assert.deepEqual(await download(p,'original'),original);
   await p.locator('#ends-1').press('Control+a');await p.keyboard.type('21');await p.keyboard.press('Enter');
   await p.keyboard.press('Control+z');assert.equal(await count(1),12);
   await p.keyboard.press('Control+Shift+z');assert.equal(await count(1),21);await fire('undo');
   await fire('sheet');await p.pdf({path:'output/'+v+'-original.pdf',format:'A4'});await fire('back');
   console.log('native JSON, undo keyboard, PDF rendered')
  }
  await item(1,'less');assert.equal(await count(1),11);assert.match(await p.locator('#shortage').textContent(),/In stock/);
  await fire('undo');assert.equal(await count(1),12);await fire('redo');
  await p.reload();await validate(p);assert.equal(await count(1),11);await fire('undo');
  await p.locator('#ends-1').fill('0');await p.locator('#countError').waitFor();await fire('revert');assert.equal(await count(1),12)
  console.log('recover shortage, reload history, invalid count passed');
  await fire('setup');await p.locator('[name="repeat"]').fill('1.5');await tap('dialog [type=submit]');await p.locator('#err-repeat').waitFor()
  await p.locator('[name="repeat"]').fill('3');await p.locator('[name="name"]').fill('Quiet sea Æ');await p.locator('[name="endsPerCm"]').fill('7.5');
  await p.locator('[name="clothCm"]').fill('50');await p.locator('[name="pieces"]').fill('2');await p.locator('[name="loomCm"]').fill('40');await p.locator('[name="gapCm"]').fill('3.2');
  await p.locator('[name="takeUpPct"]').fill('6.8');await tap('dialog [type=submit]');await title('Quiet sea');
  assert.equal(await p.locator('#stats b').nth(2).textContent(),'150')
  await fire('zoom');await fire('locate');await fire('zoom')
  await item(0,'pick');await tap('[data-yarn=I09]');
  await change(0,'copy');await change(1,'down');await change(0,'delete');
  await fire('add');await p.locator('#newCount').fill('7');await tap('[data-yarn=S08]');
  assert.equal(await count(6),7);
  await item(6,'more');assert.equal(await count(6),8);
  await fire('undo');assert.equal(await count(6),7)
  if(mobile)await fire('stock');await fire('all');await p.locator('#inventory tbody tr:nth-child(8)').waitFor();
  console.log(name,'edited stock',await p.locator('#inventory').innerText())
  if(mobile)await fire('sequence');
  await clickMenu();const saved=await download(p,name+'-saved');
  const expected={...original,name:'Quiet sea Æ',endsPerCm:7.5,clothCm:50,pieces:2,gapCm:3.2,loomCm:40,takeUpPct:6.8,repeat:3,stripes:[original.stripes[1],{yarn:'I09',ends:14},...original.stripes.slice(2),{yarn:'S08',ends:7}]};
  assert.deepEqual(saved,expected);
  await clickMenu();await fire('sheet');await p.locator('article').waitFor();if(!mobile)await p.pdf({path:'output/'+v+'-edited.pdf',format:'Letter'});
  await fire('back');await tap('.planlink:visible');await tap('button[data-i="1"][data-act=open]');await title('Dusk');
  if(!mobile)assert.deepEqual(await download(p,'dusk'),dusk);
  await item(1,'less');await tap('.planlink:visible');await tap('button[data-i="0"][data-act=open]');await title('Quiet sea');await fire('redo');assert.equal(await count(6),8)
  await clickMenu();await load(p,{name:'bad.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...dusk,stripes:[{yarn:'XXX',ends:0}]}))});
  await p.locator('dialog.failure').waitFor();await p.locator('dialog [data-act=close]').click();assert.equal(await count(6),8);
  console.log(name,'reorder/delete/add/assign, plan switching, history, invalid import pass')
  const p2=await open(desktop);await validate(p2);await load(p2,'output/'+v+'-'+name+'-saved.json')
  await p2.locator('.job:visible').filter({hasText:'Quiet sea'}).waitFor();assert.deepEqual(await download(p2,name+'-round'),saved);
  await p2.locator('#row-6 [data-act=more]').click();await p2.reload();await validate(p2);assert.equal(await p2.inputValue('#ends-6'),'8');
  console.log(name,'new profile imported editable JSON pass');await p2.context().close();await p.context().close()
  }catch(e){console.error(name,e);process.exitCode=1}
 }
});
