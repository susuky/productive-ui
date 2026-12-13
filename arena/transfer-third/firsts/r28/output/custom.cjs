const fs=require('node:fs'), assert=require('node:assert/strict');
const run=require('./server.cjs');
const custom=[
  {id:'s-01',title:'澎湖絲瓜炒蛋',servings:4,ingredients:[
    {itemId:'egg-chicken',name:'蛋',variant:'雞蛋',quantity:3,unit:'個'},
    {itemId:'loofah',name:'絲瓜',variant:'澎湖',quantity:260,unit:'g'}
  ]},
  {id:'s-02',title:'鹹蛋蒸肉',servings:2,ingredients:[
    {itemId:'egg-chicken',name:'蛋',variant:'雞蛋',quantity:1,unit:'個'},
    {itemId:'egg-duck',name:'蛋',variant:'鹹鴨蛋',quantity:1,unit:'個'},
    {itemId:'pork',name:'豬肉',variant:'絞肉',quantity:180,unit:'g'}
  ]},
  {id:'s-03',title:'絲瓜湯',servings:3,ingredients:[{itemId:'loofah',name:'絲瓜',variant:'澎湖',quantity:1.5,unit:'個'}]}
];
run(async make=>{
  const d=await make(1280,800);
  for(const r of custom){
    const src='output/'+r.id+'.json';
    fs.writeFileSync(src,JSON.stringify(r,null,2));
    await d.locator('#recipes').setInputFiles(src);
    await d.getByRole('button',{name:'加入'+r.title}).waitFor();
  }
  await d.getByRole('button',{name:'加入澎湖絲瓜炒蛋'}).click();
  await d.getByRole('button',{name:'減少澎湖絲瓜炒蛋的份數'}).click();
  await d.getByRole('button',{name:'移除澎湖絲瓜炒蛋'}).click();
  assert.equal(await d.getByRole('spinbutton').count(),0);
  assert.ok(await d.getByRole('button',{name:'下載 CSV'}).isDisabled());
  await d.getByRole('button',{name:'復原移除'}).click();
  assert.equal(await d.getByRole('spinbutton').inputValue(),'3');
  console.log('PASS last dish removed, CSV disabled, undo restores adjusted yield');
  await d.getByRole('button',{name:'加入鹹蛋蒸肉'}).click();
  await d.getByRole('button',{name:'減少鹹蛋蒸肉的份數'}).click();
  await d.getByRole('button',{name:'加入絲瓜湯'}).click();
  await d.getByRole('spinbutton',{name:'絲瓜湯份數'}).fill('1');
  await d.getByRole('spinbutton',{name:'鹹蛋蒸肉份數'}).focus();
  await d.locator('#workspace').setInputFiles('output/s-01.json');
  await d.getByText(/工作檔格式有誤/).waitFor();
  assert.equal(await d.getByRole('spinbutton').count(),3);
  console.log('PASS opening a recipe as a work file leaves current plan in place');
  const [dl]=await Promise.all([d.waitForEvent('download'),d.locator('#save').click()]);
  await dl.saveAs('output/custom-work.json');
  const restored=JSON.parse(fs.readFileSync('output/custom-work.json'));
  assert.deepEqual(restored.recipes,[...custom].reverse());
  assert.equal(restored.activeId,'s-02');
  console.log('PASS 3 imported recipes carried, no unused example recipes');
  const p=await make(390,844,true);
  await p.locator('#workspace').setInputFiles('output/custom-work.json');
  await p.locator('.dish.active').waitFor();
  await p.getByRole('spinbutton').first().tap();
  assert.equal(await p.getByRole('spinbutton').first().inputValue(),'1');
  await p.getByRole('spinbutton').first().blur();
  await p.screenshot({path:'output/custom-phone.png'});
  await p.getByRole('button',{name:/購物清單/}).tap();
  const [csv]=await Promise.all([p.waitForEvent('download'),p.locator('#csv').tap()]);
  await csv.saveAs('output/custom-phone.csv');
  const data=fs.readFileSync('output/custom-phone.csv','utf8').trim().split('\r\n').sort();
  assert.deepEqual(data,['itemId,name,variant,quantity,unit','egg-chicken,蛋,雞蛋,2.75,個','egg-duck,蛋,鹹鴨蛋,0.5,個','loofah,絲瓜,澎湖,195,g','loofah,絲瓜,澎湖,0.5,個','pork,豬肉,絞肉,90,g'].sort());
  console.log('PASS custom 390px phone CSV grouped fractional counts, same name variants, same ID in distinct units');
  await p.screenshot({path:'output/custom-shopping.png'});
  await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await p.context().setOffline(true);
  await p.reload();
  await p.getByRole('button',{name:'增加鹹蛋蒸肉的份數'}).tap();
  assert.equal(await p.getByRole('spinbutton').first().inputValue(),'2');
  assert.equal(await p.locator('.grocery').filter({hasText:'雞蛋'}).locator('.amount').innerText(),'3.25個');
  console.log('PASS mobile offline refresh and touch edits rerender combined amounts');
});
