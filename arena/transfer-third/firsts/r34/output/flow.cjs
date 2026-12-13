const {run,paths,ids,fs}=require('./runtime.cjs');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const tag=process.argv[2]||'trial';
const outs='output/'+tag+'-';
const sample=paths.map(f=>JSON.parse(fs.readFileSync(f,'utf8')));
const failures=[];
const log=(...a)=>console.log(...a);
function watch(p) {
  p.setDefaultTimeout(5000);
  p.on('pageerror',e=>failures.push('page '+e.message));
  p.on('console',m=>{if(m.type()==='error') failures.push('console '+m.text())});
}
async function openFile(p,btn,files) {
  const dialog=p.waitForEvent('filechooser');
  await p.locator(btn).click();
  await (await dialog).setFiles(files);
}
async function fetchFile(p,btn,out) {
  const dp=p.waitForEvent('download');
  await p.locator(btn).click();
  const d=await dp, dest=outs+out;
  await d.saveAs(dest);
  assert.equal(await d.failure(),null);
  log(d.suggestedFilename(),dest);
  return fs.readFileSync(dest,'utf8');
}
async function shot(p,n) {
  await p.screenshot({path:outs+n+'.png'});
}
async function visible(p,sel) {
  const bb=await p.locator(sel).boundingBox();
  const v=p.viewportSize();
  assert(bb && bb.y>=0 && bb.y+bb.height<=v.height && bb.x>=0 && bb.x+bb.width<=v.width,sel+' '+JSON.stringify(bb));
}
function expected(factor=1) {
  const out={
    'shiitake-dried,g':['香菇','乾燥',3*factor],
    'shiitake-fresh,g':['香菇','新鮮',120],
    'shiitake-fresh,個':['香菇','新鮮',6],
    'rice-white,g':['白米','蓬萊米',225],
    'chicken-thigh,g':['雞腿肉','去骨',360],
    'soy-light,ml':['醬油','薄鹽',27.5],
    'water,ml':['水','',247.5+240*factor],
    'egg,個':['雞蛋','',4+0.5*factor],
    'scallion,g':['青蔥','',12+4*factor],
    'olive-oil,ml':['橄欖油','',10],
    'tofu-soft,g':['豆腐','嫩豆腐',70*factor],
    'pepper-white,g':['白胡椒粉','',.125*factor]};
  return out;
}
async function compare(p,n) {
  const rows=await p.locator('.item').evaluateAll(list=>list.map(row=>['.food','.variant','.value','.unit'].map(sel=>row.querySelector(sel)?.textContent||'')));
  const exp=Object.entries(expected(n)).map(([k,[name,v,q]])=>[name,v,String(q),k.split(',')[1]]);
  assert.deepEqual(rows.sort(),exp.sort());
  log('screen '+n+' servings 12 ingredient groups exact, mushrooms',rows.filter(r=>r[0]==='香菇'));
}
function csvCheck(content,n) {
  const [header,...rows]=content.trimEnd().split(/\r?\n/);
  assert.equal(header,'itemId,name,variant,quantity,unit');
  const exp=Object.entries(expected(n)).map(([k,[name,v,q]])=>[k.split(',')[0],name,v,q,k.split(',')[1]].join(','));
  assert.deepEqual(rows.sort(),exp.sort());
  log('native CSV '+n+' servings exact');
}
run(async(browser,url)=>{
  const desktop=await browser.newContext({viewport:{width:1366,height:850}});
  const p=await desktop.newPage();watch(p);
  await p.goto(url+'index.html?test=yes');
  await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await shot(p,'desktop-start');
  await desktop.setOffline(true);
  for(let i=0;i<paths.length;i++){
    await openFile(p,i?'#import':'#start',paths[i]);
    await p.getByRole('heading',{name:sample[i].title,exact:true}).waitFor();
  }
  assert.equal(await p.locator('.entry').count(),4);
  assert.equal(await p.locator('.item').count(),0);
  log('four successive imports, offline');
  await shot(p,'desktop-import');
  const rows=p.locator('.entry');
  await rows.nth(0).locator('.addRow').click();
  await p.locator('#more').click();
  await rows.nth(2).locator('.addRow').click();
  await p.locator('#portions').fill('2');
  await rows.nth(3).locator('.addRow').click();
  await p.locator('#portions').fill('3');
  await p.locator('#portions').press('Enter');
  await compare(p,3);
  await p.locator('#remove').click();
  assert.equal(await p.locator('.item').count(),9);
  assert.equal(await p.locator('#undo').evaluate(x=>document.activeElement===x),true);
  await shot(p,'removed');
  await p.reload();
  await p.locator('#undo').focus();
  await p.keyboard.press('Enter');
  await compare(p,3);
  await p.locator('#portions').fill('1');
  await p.reload();
  await compare(p,1);
  assert.equal(await p.locator('#title').innerText(),sample[3].title);
  assert.equal(await p.locator('#portions').inputValue(),'1');
  await p.locator('.item').nth(2).locator('.name').click();
  assert.equal(await p.locator(':checked').count(),1);
  await shot(p,'desktop-ready');
  const original=JSON.parse(await fetchFile(p,'#original','original.json'));
  assert.deepEqual(original,sample[3]);log('original unchanged, 4 servings');
  csvCheck(await fetchFile(p,'#csv','desktop.csv'),1);
  const work=JSON.parse(await fetchFile(p,'#save','work.json'));
  assert.deepEqual(work.recipes,sample);
  assert.deepEqual(work.plan,[{id:ids[0],servings:3},{id:ids[2],servings:2},{id:ids[3],servings:1}]);
  assert.equal(work.activeId,ids[3]);
  log('work saved, 4 recipes 3 planned, active',work.activeId);
  await desktop.close();

  const mobile=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,offline:true});
  const m=await mobile.newPage();watch(m);
  await m.goto(pathToFileURL(path.resolve('site/index.html')).href);
  await shot(m,'small-start');
  const open=m.waitForEvent('filechooser');
  await m.locator('#open').tap();
  await (await open).setFiles(outs+'work.json');
  await m.locator('#portions').waitFor();
  await shot(m,'small-received');
  assert.equal(await m.evaluate(()=>window.scrollY),0);
  assert.equal(await m.locator('#title').innerText(),sample[3].title);
  assert.equal(await m.locator('#portions').inputValue(),'1');
  for (let id of ['title','portions','more','csv']) await visible(m,'#'+id);
  await compare(m,1);
  await m.locator('#more').tap({position:{x:6,y:22}});
  assert.equal(await m.locator('#portions').inputValue(),'2');
  await m.locator('#more').tap();
  await compare(m,3);
  await m.waitForTimeout(860);
  await shot(m,'small-adjusted');
  csvCheck(await fetchFile(m,'#csv','mobile.csv'),3);
  await m.reload();
  assert.equal(await m.locator('#portions').inputValue(),'3');
  assert(await m.locator('.item').nth(2).locator('input').isChecked());
  await m.locator('#choose').tap();
  await shot(m,'small-chooser');
  await m.locator('.entry').first().locator('.inspect').tap();
  assert.equal(await m.locator('#title').innerText(),sample[0].title);
  await m.locator('#choose').tap();
  await m.locator('.entry').last().locator('.inspect').tap();
  assert.equal(await m.locator('#portions').inputValue(),'3');
  const mobileWork=JSON.parse(await fetchFile(m,'#save','mobile-work.json'));
  assert.equal(mobileWork.plan[2].servings,3);
  await mobile.close();
  const next=await browser.newContext({viewport:{width:390,height:768},hasTouch:true,isMobile:true});
  const q=await next.newPage();watch(q);
  await q.goto(url);
  await shot(q,'phone-initial');
  await openFile(q,'#open',outs+'mobile-work.json');
  await q.locator('#portions').waitFor();
  await shot(q,'phone-received');
  await compare(q,3);
  await q.locator('#detail').tap();
  await shot(q,'phone-details');
  assert.equal(await q.locator('#lines .line').nth(3).locator('.value').textContent(),'0.375');
  await q.locator('#detail').tap();
  await q.locator('#remove').tap();
  await q.locator('#undo').tap();
  await compare(q,3);
  await q.locator('#choose').tap();
  await q.locator('.addRow').tap();
  assert.equal(await q.locator('#title').innerText(),sample[1].title);
  log('mobile work returned, detail, remove/undo and adding unplanned recipe passed');
  await next.close();
  assert.deepEqual(failures,[]);log('PASS');
});
