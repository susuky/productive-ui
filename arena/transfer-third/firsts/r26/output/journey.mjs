import {start,click,shot,check,prefix,record} from './start.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const names=['chicken-rice','tofu-soup','mushroom-omelet','egg-rice'];
const sample=names.map(x=>'input/samples/'+x+'.json');
const read=path=>JSON.parse(fs.readFileSync(path,'utf8'));
const recipes=sample.map(read);
const pass=[];
const summary=(msg)=>{pass.push(msg);console.log(msg);record('journey',pass)};
const save=async(p,trigger,target)=>{
  const [d]=await Promise.all([p.waitForEvent('download'),trigger()]);
  const file='output/'+prefix+'-'+target;
  await d.saveAs(file);assert.equal(await d.failure(),null);assert.ok(fs.statSync(file).size);
  console.log('Download:',d.suggestedFilename(),fs.statSync(file).size);
  return file;
};
const action=(p,a)=>p.locator('button[data-act="'+a+'"]:visible').first();
const file=async(p,a,path,touch=false)=>{
  const [chooser]=await Promise.all([p.waitForEvent('filechooser'),touch?action(p,a).tap():click(p,a)]);
  await chooser.setFiles(path);
};
async function rowCheck(p,portions,target,touch=false){
  const expected=new Map();
  for(const [n,port] of portions.entries()){
    const r=recipes[n];
    if(!port)continue;
    for(const i of r.ingredients){
      const key=i.itemId+'|'+i.unit;
      expected.set(key,{...i,quantity:String(i.quantity*port/r.servings+Number(expected.get(key)?.quantity||0))});
    }
  }
  assert.equal(await p.locator('#shopping li').count(),expected.size);
  for(const e of expected.values()){
    const row=p.locator('#shopping li').filter({hasText:e.name}).filter({hasText:e.variant}).filter({hasText:e.quantity+' '+e.unit});
    assert.equal(await row.count(),1,e.itemId+e.unit+e.quantity);
  }
  const csv=await save(p,()=>touch?action(p,'csv').tap():click(p,'csv'),target+'.csv');
  const text=fs.readFileSync(csv,'utf8').trim();
  const [header,...rows]=text.split(/\r?\n/);
  assert.equal(header,'itemId,name,variant,quantity,unit');
  assert.deepEqual(rows.sort(),[...expected.values()].map(i=>[i.itemId,i.name,i.variant,i.quantity,i.unit].join(',')).sort());
  summary(target+' — all '+rows.length+' displayed groups and downloaded CSV rows match independently scaled original recipe lines');
}
const waitActive=async(p,n,count)=>{
  await p.getByRole('heading',{name:recipes[n].title,exact:true}).waitFor();
  assert.equal(await p.locator('#servings').inputValue(),String(count));
}
const touch=async(p,a)=>action(p,a).tap();
const pick=async(p,i)=>p.locator('.choose:visible').filter({hasText:recipes[i].title}).click();
await start(async(open,url,b)=>{
  let p=await open(1366,800);
  try{
    await file(p,'import',sample[3]);
    await p.getByText('食譜庫',{exact:false}).first().waitFor();
    assert.equal(await p.locator('.choose').count(),1);
    await file(p,'import',sample[0]);
    await p.locator('.choose').nth(1).waitFor();
    await file(p,'import',[sample[1],sample[2]]);
    await p.locator('.choose').nth(3).waitFor();
    await shot(p,'imported');summary('One-by-one and multiple native file chooser imports preserve all four recipes');
    await pick(p,0);await waitActive(p,0,2);
    await p.locator('#servings').fill('3');
    await p.locator('#servings').press('Enter');
    await click(p,'library');
    await p.keyboard.press('Escape');assert.equal(await p.locator('dialog').isVisible(),false);
    assert.equal(await p.evaluate(()=>document.activeElement.id),'library');
    await p.keyboard.press('Enter');await pick(p,2);await waitActive(p,2,1);
    await click(p,'more');await click(p,'library');await pick(p,1);
    await click(p,'less');await waitActive(p,1,3);
    await shot(p,'desktop-ready',true);
    await rowCheck(p,[3,3,2,0],'desktop');
    const original=await save(p,()=>click(p,'recipe'),'original.json');
    assert.deepEqual(read(original),recipes[1]);
    await click(p,'remove');await shot(p,'removed');
    assert.equal(await p.getByText('乾燥',{exact:true}).count(),0);
    await click(p,'undo');await waitActive(p,1,3);
    await rowCheck(p,[3,3,2,0],'undo');
    await p.locator('.switch').filter({hasText:recipes[0].title}).click();
    await waitActive(p,0,3);
    await p.locator('.switch').filter({hasText:recipes[1].title}).click();
    await waitActive(p,1,3);
    await p.locator('#shopping label').filter({hasText:'乾燥'}).click();
    await p.reload();await waitActive(p,1,3);
    assert.equal(await p.locator('input:checked').count(),1);
    summary('Keyboard dialog return, typing, repeat switch, remove/undo, original JSON and local autosave/reload passed');
    const work=await save(p,()=>click(p,'backup'),'work.json');
    const data=read(work);
    assert.deepEqual(data.recipes.map(r=>r.id).sort(),[...names].sort());
    recipes.forEach(r=>assert.deepEqual(data.recipes.find(x=>x.id===r.id),r));
    assert.equal(data.activeId,recipes[1].id);
    assert.deepEqual(data.plan.map(x=>[x.id,x.servings]),[[names[0],3],[names[2],2],[names[1],3]]);
    summary('Downloaded work JSON includes all 4 originals, 3 planned quantities, active soup and checked item');
    const desktop=p;
    for(const width of [320,390]){
      p=await open(width,width===320?568:720,true);
      await shot(p,width+'-before');
      await touch(p,'files');await shot(p,width+'-work-menu');
      await file(p,'open',work,true);
      await waitActive(p,1,3);await shot(p,width+'-restored');
      const box=await p.locator('#servings').boundingBox();
      assert.ok(box.y>0&&box.y+box.height<400);
      assert.equal(await p.locator('input:checked').count(),1);
      await touch(p,'more');await waitActive(p,1,4);await touch(p,'more');
      await waitActive(p,1,5);
      assert.equal(await p.locator('input:checked').count(),0);
      await shot(p,width+'-updated');
      await rowCheck(p,[3,5,2,0],width+'-updated',true);
      await touch(p,'toggle');await shot(p,width+'-switch');
      await p.locator('.switch').filter({hasText:recipes[2].title}).tap();
      await waitActive(p,2,2);
      await touch(p,'remove');await touch(p,'undo');await waitActive(p,2,2);
      await touch(p,'library');await shot(p,width+'-catalog');
      await p.locator('.choose').filter({hasText:recipes[3].title}).tap();
      await waitActive(p,3,2);
      await touch(p,'less');await waitActive(p,3,1);
      await rowCheck(p,[3,5,2,1],width+'-all',true);
      const client=await p.context().newCDPSession(p);
      await client.send('Network.clearBrowserCache');await p.context().setOffline(true);
      await p.reload();await waitActive(p,3,1);
      await touch(p,'more');await p.goto(url);await waitActive(p,3,2);
      await p.reload();await waitActive(p,3,2);
      const orig=await save(p,()=>touch(p,'recipe'),width+'-offline-recipe.json');
      assert.deepEqual(read(orig),recipes[3]);
      await shot(p,width+'-offline',true);
      summary(width+'px fresh touch browser imported desktop download, edited active servings, toggled menu, undid removal, added unplanned recipe, cleared HTTP cache and continued offline on query entry and folder root');
      await p.context().close();
    }
    p=desktop;
    await file(p,'open',work);
    await p.locator('dialog[open]').waitFor();await click(p,'close');
    await waitActive(p,1,3);
    await file(p,'import',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{')});
    await p.getByText('檔案格式不符').waitFor();await shot(p,'error');await click(p,'close');await waitActive(p,1,3);
    await p.evaluate(()=>{const old=Storage.prototype.setItem;Storage.prototype.setItem=function(){Storage.prototype.setItem=old;throw new Error('Temporary storage error')}});
    await click(p,'more');await p.locator('#warning').waitFor();
    await shot(p,'storage');await click(p,'retry');assert.ok(await p.locator('#warning').isHidden());await p.reload();await waitActive(p,1,4);
    summary('Malformed JSON retained the prior selection, cancelled replacement preserved the menu, forced failed local write and retry persisted after reload');
  }catch(e){
    if(!p.isClosed()){await shot(p,'failure',true);console.log((await p.locator('body').innerText()).slice(0,1100))}
    throw e;
  }
});
