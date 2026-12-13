const fs=require('fs');
const assert=require('node:assert/strict');
const run=require('./server.cjs');
const phase=process.argv[2]||'test';
const out=file=>'output/'+phase+'-'+file;
const failures=[];
function verify(label,fn){
  try{fn();console.log('PASS',label)}
  catch(e){console.log('FAIL',label,e.message);failures.push(label)}
}
async function savePNG(p,name,fullPage=false){
  await p.screenshot({path:out(name+'.png'),fullPage});
}
async function open(p,btn,list,mobile=false){
  const control=p.getByRole('button',{name:btn});
  const [chooser]=await Promise.all([p.waitForEvent('filechooser'),mobile?control.tap():control.click()]);
  await chooser.setFiles(list);
  await p.locator('#notice').waitFor({state:'visible'});
}
async function download(p,control,file,mobile=false){
  const [dl]=await Promise.all([p.waitForEvent('download'),mobile?control.tap():control.click()]);
  await dl.saveAs(out(file));
  console.log('Download',dl.suggestedFilename(),'as',out(file));
  return fs.readFileSync(out(file),'utf8');
}
const file=id=>'input/samples/'+id+'.json';
const samples=['chicken-rice','tofu-soup','mushroom-omelet','egg-rice'].map(id=>JSON.parse(fs.readFileSync(file(id))));
const [chicken,tofu,omelet,egg]=samples;
function amounts(t){
  return [
    ['rice-white','白米','蓬萊米','225','g'],
    ['chicken-thigh','雞腿肉','去骨','360','g'],
    ['shiitake-fresh','香菇','新鮮','120','g'],
    ['soy-light','醬油','薄鹽','27.5','ml'],
    ['water','水','',String(247.5+240*t),'ml'],
    ['tofu-soft','豆腐','嫩豆腐',String(t*70),'g'],
    ['shiitake-dried','香菇','乾燥',String(t*3),'g'],
    ['egg','雞蛋','',String(t*.5+4),'個'],
    ['pepper-white','白胡椒粉','',String(.125*t),'g'],
    ['scallion','青蔥','',String(12+4*t),'g'],
    ['shiitake-fresh','香菇','新鮮','6','個'],
    ['olive-oil','橄欖油','','10','ml']
  ];
}
async function checkVisible(p,amount,label){
  const rows=await p.locator('.grocery').evaluateAll(items=>items.map(el=>[
    el.querySelector('.item').firstChild.textContent,
    el.querySelector('.variant')?.textContent||'',
    el.querySelector('.amount').firstChild.textContent,
    el.querySelector('.unit').textContent
  ].join(',')));
  console.log(label,'screen rows',rows);
  verify(label+' 12 grouped rows, fractional quantities, varieties and units',()=>assert.deepEqual(rows.sort(),amounts(amount).map(a=>a.slice(1).join(',')).sort()));
}
function checkCSV(csv,t,label){
  const [header,...data]=csv.trim().split(/\r?\n/);
  verify(label+' CSV exact header, UTF-8, IDs, names, variants, amounts and units',()=>{
    assert.equal(header,'itemId,name,variant,quantity,unit');
    assert.deepEqual(data.sort(),amounts(t).map(a=>a.join(',')).sort());
  });
}
async function visible(p,loc,label){
  const pos=await loc.boundingBox(), size=p.viewportSize();
  console.log(label, JSON.stringify({pos,size}));
  verify(label,()=>assert.ok(pos.y>=0 && pos.x>=0 && pos.y+pos.height<=size.height && pos.x+pos.width<=size.width));
}
run(async(make,url)=>{
  const desktop=await make(1366,768);
  const errors=[];
  desktop.on('pageerror',e=>errors.push(e.message));
  await savePNG(desktop,'desktop-start',true);
  await open(desktop,/匯入食譜/,file('chicken-rice'));
  await desktop.getByText('已匯入 1 道食譜').waitFor();
  await open(desktop,/匯入食譜/,[file('tofu-soup'),file('mushroom-omelet'),file('egg-rice')]);
  await desktop.getByText('已匯入 3 道食譜').waitFor();
  verify('Single then multi-file import, four supplied recipes',()=>assert.equal(fs.existsSync(file(chicken.id)),true));
  for(const r of [chicken,tofu,omelet]){
    await desktop.getByRole('button',{name:'加入'+r.title,exact:true}).click();
  }
  await desktop.getByRole('button',{name:'增加'+chicken.title+'的份數'}).click();
  const select=r=>desktop.getByRole('spinbutton',{name:r.title+'份數'});
  await select(omelet).fill('2');
  await select(tofu).fill('1');
  await desktop.getByRole('button',{name:'移除'+omelet.title}).click();
  const rowsAfterRemove=await desktop.getByRole('spinbutton').count();
  const left=await desktop.locator('.grocery').count();
  verify('Removal reduces plan and recomputes groceries',()=>{assert.equal(rowsAfterRemove,2);assert.equal(left,10)});
  await savePNG(desktop,'removed');
  await desktop.getByRole('button',{name:/復原/}).click();
  const restored=await select(omelet).inputValue();
  verify('Undo restores prior servings',()=>assert.equal(restored,'2'));
  await select(tofu).click();
  await desktop.getByRole('checkbox').first().check();
  await desktop.locator('#notice').waitFor({state:'hidden'});
  await savePNG(desktop,'desktop');
  await checkVisible(desktop,1,'Desktop');
  await visible(desktop,desktop.getByRole('button',{name:'下載 CSV'}),'Desktop CSV visible at initial scroll');
  const original=await download(desktop,desktop.getByRole('button',{name:'下載'+tofu.title+'原食譜 JSON'}),'original.json');
  verify('Scaled recipe exported in original amounts and schema',()=>assert.deepEqual(JSON.parse(original),tofu));
  const work=await download(desktop,desktop.getByRole('button',{name:'另存工作檔'}),'work.json');
  const data=JSON.parse(work);
  verify('Portable file contains four recipes, three selected, active and original amounts',()=>{
    assert.equal(data.recipes.length,4);
    for(const s of samples)assert.deepEqual(data.recipes.find(d=>d.id===s.id),s);
    assert.deepEqual(data.plan,[{id:chicken.id,servings:3},{id:tofu.id,servings:1},{id:omelet.id,servings:2}]);
    assert.equal(data.activeId,tofu.id);
  });
  const csv=await download(desktop,desktop.getByRole('button',{name:'下載 CSV'}),'desktop.csv');
  checkCSV(csv,1,'Desktop');
  await desktop.reload();
  const active=await desktop.locator('.active .name').innerText();
  const current=await select(tofu).inputValue();
  const checked=await desktop.getByRole('checkbox').first().isChecked();
  verify('Local refresh restores selected recipe, portions, bought state',()=>{
    assert.equal(active,tofu.title);assert.equal(current,'1');assert.ok(checked);
  });
  await desktop.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await desktop.context().setOffline(true);
  await desktop.goto(url+'index.html?offline=1');
  await select(tofu).waitFor();
  await checkVisible(desktop,1,'Offline reopen at index.html');
  await desktop.getByRole('button',{name:tofu.title,exact:true}).click();
  await savePNG(desktop,'recipe');
  const dialogText=await desktop.getByRole('dialog').innerText();
  verify('Offline ingredient detail scaled from 4 to 1',()=>assert.match(dialogText,/0\.125/));
  await desktop.keyboard.press('Escape');
  const phone=await make(320,568,true);
  phone.on('pageerror',e=>errors.push(e.message));
  await savePNG(phone,'phone-start');
  await open(phone,'開啟工作檔',out('work.json'),true);
  const input=phone.getByRole('spinbutton',{name:tofu.title+'份數'});
  await input.waitFor();
  const first=await phone.locator('.dish').first().innerText();
  const was=await input.inputValue();
  const width=await phone.evaluate(()=>document.documentElement.scrollWidth);
  verify('Fresh 320px phone starts with active dish, exact quantity and no horizontal overflow',()=>{
    assert.ok(first.includes(tofu.title));assert.equal(was,'1');assert.equal(width,320)
  });
  await visible(phone,input,'Phone imported quantity within viewport');
  await savePNG(phone,'phone-open');
  await phone.getByRole('button',{name:'增加'+tofu.title+'的份數'}).tap();
  const changed=await input.inputValue();
  verify('Touch increments active quantity directly',()=>assert.equal(changed,'2'));
  await phone.getByRole('button',{name:/購物清單/}).tap();
  await checkVisible(phone,2,'Phone revised');
  await visible(phone,phone.getByRole('button',{name:'下載 CSV'}),'Phone direct CSV after list tap');
  await savePNG(phone,'phone-shopping');
  const phoneCSV=await download(phone,phone.getByRole('button',{name:'下載 CSV'}),'phone.csv',true);
  checkCSV(phoneCSV,2,'Phone revised');
  await phone.getByRole('button',{name:'回到菜單'}).tap();
  await phone.getByRole('button',{name:'加入'+egg.title}).tap();
  const total=await phone.locator('.grocery').filter({hasText:'白米'}).locator('.amount').innerText();
  verify('Unplanned recipe preserved and usable on phone',()=>assert.equal(total.replaceAll(/\s/g,''),'365g'));
  await phone.getByRole('button',{name:'移除'+egg.title}).tap();
  await phone.locator('#notice').waitFor({state:'hidden'});
  await savePNG(phone,'phone-undo');
  await phone.getByRole('button',{name:/復原/}).tap();
  await phone.reload();
  const count=await phone.getByRole('spinbutton').count();
  verify('Mobile undo and reload',()=>assert.equal(count,4));
  verify('No page exceptions',()=>assert.deepEqual(errors,[]));
  console.log('Failed assertions:',failures);
  if(failures.length)process.exitCode=1;
});
