const {chromium}=require('playwright');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const assert=require('node:assert/strict');
const folder=path.resolve('site');
const prefix='/demo/menu/';
const mime={'.html':'text/html','.svg':'image/svg+xml','.css':'text/css','.js':'text/javascript'};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(!url.pathname.startsWith(prefix)) return res.writeHead(404).end();
  const key=decodeURIComponent(url.pathname.slice(prefix.length))||'index.html';
  const file=path.resolve(folder,key);
  if(!file.startsWith(folder+path.sep)||!fs.existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]+';charset=utf-8'});
  fs.createReadStream(file).pipe(res);
});
const report=[];
const log=(...msg)=>{report.push(msg.join(' '));console.log(...msg)};
const samples=['chicken-rice','tofu-soup','egg-rice','mushroom-omelet'];
const files=samples.map(x=>'input/samples/'+x+'.json');
const source=files.map(file=>JSON.parse(fs.readFileSync(file,'utf8')));
const output=path.resolve('output');
const screen=async (p,name)=>{await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:path.join(output,name+'.png'),fullPage:true})};
const capture=async (p,id,name)=>{
  const pending=p.waitForEvent('download');
  await p.click(id);
  const dl=await pending;
  const file=path.join(output,name);
  await dl.saveAs(file);
  return fs.readFileSync(file,'utf8');
};
const dimensions=async p=>p.evaluate(()=>({
  w:innerWidth,h:innerHeight,doc:document.documentElement.scrollWidth,
  broken:[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src),
  editor:document.querySelector('.edit-head')?.getBoundingClientRect().toJSON(),
  body:document.body.scrollHeight,
  title:document.querySelector('.edit-head h3')?.innerText
}));
async function amount(p,expected){
  await p.locator('#servings').fill(String(expected));
  await p.locator('#servings').press('Enter');
  assert.equal(await p.locator('#servings').inputValue(),String(expected));
}
async function verify(p,expected,name){
  const data=await capture(p,'#csv',name);
  const [header,...rows]=data.trimEnd().split(/\r?\n/);
  assert.equal(header,'itemId,name,variant,quantity,unit');
  const expectedRows=Object.keys(expected).length;
  assert.equal(rows.length,expectedRows);
  const html=await p.locator('#list li').evaluateAll(items=>items.map(el=>el.textContent.replace(/\s/g,'')));
  assert.equal(html.length,rows.length);
  for(const line of rows){
    const [id,item,variant,q,unit]=line.split(',');
    assert.equal(q,expected[id+'-'+unit],line);
    assert(html.includes(item+variant+q+unit),JSON.stringify({html,line}));
  }
  log(name,'matches all',rows.length,'quantities plus labels and variants displayed on screen');
}
const expected={'rice-white-g':'295','chicken-thigh-g':'360','shiitake-fresh-g':'120','shiitake-fresh-個':'6','shiitake-dried-g':'3','soy-light-ml':'31.25','water-ml':'565','tofu-soft-g':'70','egg-個':'5.5','pepper-white-g':'0.125','scallion-g':'22','olive-oil-ml':'10'};
(async()=>{
  let browser;
  const errors=[];
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const url='http://127.0.0.1:'+server.address().port+prefix;
    browser=await chromium.launch({headless:true});
    const newPage=async(w,h,phone=false)=>{
      const c=await browser.newContext({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone,acceptDownloads:true,locale:'zh-TW'});
      const p=await c.newPage();
      p.setDefaultTimeout(4500);
      p.on('pageerror',err=>errors.push(err.message));
      p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
      await p.goto(url);
      await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
      return p;
    };
    const page=await newPage(1440,900);
    await screen(page,'desktop-empty');
    log('Desktop initial',JSON.stringify(await dimensions(page)));
    for(let i=0;i<files.length;i++){
      await page.setInputFiles('#recipe-files',files[i]);
      await page.locator('#catalog .recipe-row').nth(i).waitFor();
      assert.equal(await page.locator('#catalog .recipe-row').count(),i+1);
    }
    log('Imported individual samples one by one');
    for(const [i,n] of [[0,3],[1,1],[2,1],[3,2]]){
      await page.click('[data-pick="'+i+'"]');
      await amount(page,n);
    }
    await page.click('[data-tab="1"]');
    await page.click('#remove');
    assert.equal(await page.locator('[data-tab]').count(),3);
    await page.click('#undo');
    assert.equal(await page.locator('[data-tab]').count(),4);
    assert.equal(await page.locator('#servings').inputValue(),'1');
    assert.equal(await page.locator('.edit-head h3').innerText(),source[1].title);
    log('Undo restores active recipe and adjusted servings at original position');
    await screen(page,'desktop-plan');
    await verify(page,expected,'desktop.csv');
    const single=JSON.parse(await capture(page,'#original','original.json'));
    assert.deepEqual(single,source[1]);
    log('Original unscaled tofu soup JSON round trip');
    const extra={id:'extra',title:'蓮藕與秋葵',servings:3,ingredients:[{itemId:'test,id',quantity:0.1,name:'秋葵，"綠色"',variant:'a,b',unit:'g'}]};
    await page.setInputFiles('#recipe-files',{name:'extra.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(extra))});
    await page.locator('[data-pick="4"]').waitFor();
    await page.locator('#list label').first().click();
    await page.reload();
    assert.equal(await page.locator('#list input:checked').count(),1);
    assert.equal(await page.locator('#servings').inputValue(),'1');
    assert.equal(await page.locator('.edit-head h3').innerText(),source[1].title);
    const saved=await capture(page,'#save','portable.json');
    assert.equal(JSON.parse(saved).recipes.length,5);
    log('Local reload retains active recipe, amounts, checked row and unplanned extra recipe');
    const phone=await newPage(360,640,true);
    await screen(phone,'mobile-empty');
    await phone.setInputFiles('#work-file','output/portable.json');
    await phone.locator('#servings').waitFor();
    const view=await dimensions(phone);
    log('Restored fresh 360x640 viewport',JSON.stringify(view));
    assert.equal(view.title,source[1].title);
    assert(view.editor.top>0 && view.editor.bottom<view.h);
    assert.equal(await phone.locator('#servings').inputValue(),'1');
    assert.equal(await phone.locator('.recipe-row').count(),5);
    assert.equal(await phone.locator('#list input:checked').count(),1);
    await phone.tap('#plus');
    await phone.waitForTimeout(220);
    assert.equal(await phone.locator('#servings').inputValue(),'2');
    await phone.context().setOffline(true);
    await phone.reload();
    await phone.locator('#servings').waitFor();
    await screen(phone,'mobile-restored');
    assert.equal(await phone.locator('#servings').inputValue(),'2');
    log('Offline phone reload retains edited amount');
    await phone.tap('#go-list');
    const mobileExpected={...expected,'water-ml':'805','tofu-soft-g':'140','shiitake-dried-g':'6','egg-個':'6','pepper-white-g':'0.25','scallion-g':'26'};
    await verify(phone,mobileExpected,'mobile.csv');
    await phone.screenshot({path:'output/mobile-shopping.png'});
    await phone.tap('#go-meal');
    await phone.tap('#minus');
    await phone.tap('#remove');
    await phone.tap('#undo');
    assert.equal(await phone.locator('#servings').inputValue(),'1');
    await verify(phone,expected,'restored.csv');
    for(const width of [320,360,375,390,414,600,768,920,921,1024,1280]){
      await phone.setViewportSize({width,height:720});
      const d=await dimensions(phone);
      assert.equal(width,d.doc,JSON.stringify(d));
      assert.deepEqual(d.broken,[]);
      if(width===320||width===921)await screen(phone,'width-'+width);
    }
    log('No horizontal page overflow or broken images across 11 widths from 320 to 1280px');
    await page.click('[data-pick="4"]');
    const csv=await capture(page,'#csv','quoted.csv');
    assert(csv.includes('"test,id","秋葵，""綠色""","a,b",0.1,g'));
    log('CSV handles quotes, commas, and UTF-8');
    const bulk=await newPage(1280,800);
    await bulk.setInputFiles('#recipe-files',files);
    await bulk.locator('[data-pick="3"]').waitFor();
    await bulk.setInputFiles('#recipe-files',files[0]);
    await bulk.waitForTimeout(100);
    assert.equal(await bulk.locator('.recipe-row').count(),4);
    await bulk.click('[data-pick="0"]');
    await bulk.click('#remove');
    assert(await bulk.locator('#csv').isDisabled());
    await bulk.click('#undo');
    assert.equal(await bulk.locator('#servings').inputValue(),'2');
    log('Batch import, duplicate id, remove final dish, restore');
    await bulk.setInputFiles('#work-file',files[0]);
    await bulk.locator('#notice.error').waitFor();
    assert.equal(await bulk.locator('#servings').inputValue(),'2');
    log('Invalid workspace leaves existing data unchanged');
    const tiny=await newPage(320,568,true);
    const three={id:'thirds',title:'蛋與醬汁「小份」',servings:3,ingredients:[
      {itemId:'simple-egg',name:'蛋',variant:'放牧',quantity:1,unit:'個'},
      {itemId:'oyster',name:'醬',variant:'蠔油',quantity:0.1,unit:'ml'},
      {itemId:'oyster',name:'醬',variant:'蠔油',quantity:0.2,unit:'ml'}
    ]};
    const six={id:'sixths',title:'雞蛋拌麵、青蔥與香菇',servings:6,ingredients:[
      {itemId:'simple-egg',name:'蛋',variant:'放牧',quantity:4,unit:'個'},
      {itemId:'sauce',name:'醬',variant:'辛味',quantity:6,unit:'ml'},
      {itemId:'truffle',name:'松露',variant:'黑',quantity:0.74074073407407,unit:'g'}
    ]};
    const uploadRecipe=rec=>({name:rec.title+'.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(rec))});
    const choosing=tiny.waitForEvent('filechooser');
    await tiny.tap('#add');
    await (await choosing).setFiles([uploadRecipe(three),uploadRecipe(six)]);
    await tiny.locator('[data-pick="1"]').waitFor();
    await tiny.tap('[data-pick="0"]');
    await amount(tiny,1);
    await tiny.tap('[data-pick="1"]');
    await amount(tiny,1);
    assert.equal((await dimensions(tiny)).doc,320);
    const sums={'simple-egg-個':'1','oyster-ml':'0.1','sauce-ml':'1','truffle-g':'0.123456789012345'};
    await verify(tiny,sums,'custom.csv');
    log('320px native chooser, punctuation, repeated lines, exact 1/3 + 4/6 and long finite decimal');
    await tiny.setInputFiles('#recipe-files',uploadRecipe({...three,title:'蛋與醬汁（修訂版）'}));
    await tiny.locator('.recipe-row h3').first().getByText('蛋與醬汁（修訂版）').waitFor();
    assert.equal(await tiny.locator('.recipe-row').count(),2);
    await tiny.tap('[data-tab="0"]');
    assert.equal(await tiny.locator('#servings').inputValue(),'1');
    await amount(tiny,1.5);
    const decimalCsv=await capture(tiny,'#csv','fractional.csv');
    assert(decimalCsv.includes('oyster,醬,蠔油,0.15,ml'));
    await tiny.tap('#remove');
    await tiny.reload();
    await tiny.tap('#undo');
    assert.equal(await tiny.locator('#servings').inputValue(),'1.5');
    log('Stable ID updates original, retains adjusted amount, fractional serving and undo after reload');
    const opening=tiny.waitForEvent('filechooser');
    await tiny.tap('#open');
    await (await opening).setFiles('output/portable.json');
    await tiny.locator('[data-tab="3"]').waitFor();
    const smallRestored=await dimensions(tiny);
    assert(smallRestored.editor.bottom<smallRestored.h);
    assert.equal(smallRestored.title,source[1].title);
    assert.equal(await tiny.locator('#servings').inputValue(),'1');
    assert.deepEqual(await tiny.locator('[data-tab] b').evaluateAll(els=>els.map(e=>e.clientWidth>=e.scrollWidth)),[true,true,true,true]);
    await tiny.tap('#plus');
    await tiny.tap('#go-list');
    await verify(tiny,mobileExpected,'tiny.csv');
    log('320x568 work file transfer via file chooser replaces existing plan, 4 sample titles fit, updated shopping amounts match');
    const distinct={id:'peas',title:'雙色豌豆',servings:2,ingredients:[
      {itemId:'green-pea',name:'豌豆',variant:'',quantity:80,unit:'g'},
      {itemId:'yellow-pea',name:'豌豆',variant:'',quantity:65,unit:'g'}
    ]};
    await tiny.setInputFiles('#recipe-files',uploadRecipe(distinct));
    await tiny.locator('.recipe-row h3').last().getByText('雙色豌豆').waitFor();
    await tiny.tap('[data-pick="5"]');
    await tiny.tap('#go-list');
    assert.equal(await tiny.locator('#list label').filter({hasText:'green-pea'}).count(),1);
    assert.equal(await tiny.locator('#list label').filter({hasText:'yellow-pea'}).count(),1);
    const peaCSV=await capture(tiny,'#csv','peas.csv');
    assert(peaCSV.includes('green-pea,豌豆,,80,g'));
    assert(peaCSV.includes('yellow-pea,豌豆,,65,g'));
    log('Same name, no variant, different IDs shown distinctly without changing CSV fields');
    assert.deepEqual(errors,[]);
    log('No browser errors');
  }catch(err){log(String(err.stack||err));log('Browser errors',JSON.stringify(errors));process.exitCode=1}
  finally{
    if(browser)await browser.close();
    server.closeAllConnections();
    await new Promise(resolve=>server.close(resolve));
    fs.writeFileSync('output/test.log',report.join('\n')+'\n');
  }
})();

