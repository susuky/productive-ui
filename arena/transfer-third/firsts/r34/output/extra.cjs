const {run,fs}=require('./runtime.cjs');
const assert=require('node:assert/strict');
const tag=process.argv[2]||'extra';
const payload=d=>({name:'自訂.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(d))});
const a={id:'custom',title:'週末試作：香烤茄子佐味噌芝麻香蔥長長長長長長長長長長長長的料理名稱',servings:4,ingredients:[
 {itemId:'one',name:'雞蛋',variant:'有機',quantity:1.125,unit:'個'},
 {itemId:'two',name:'雞蛋',variant:'有機',quantity:0.75,unit:'個'},
 {itemId:'three',name:'醬油,米酒',variant:'含"有機"\n醬油',quantity:.1,unit:'ml'},
 {itemId:'four',name:'鹽',variant:'',quantity:0.1,unit:'g'},
 {itemId:'four',name:'鹽',variant:'',quantity:0.2,unit:'g'}
]};
run(async(b,url)=>{
  const ctx=await b.newContext({viewport:{width:320,height:550}});
  const p=await ctx.newPage();p.setDefaultTimeout(4000);
  await p.goto(url);
  await p.evaluate(()=>{window.savedSet=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('QuotaExceededError')}});
  await p.locator('#recipeFile').setInputFiles(payload(a));
  await p.locator('#add').click();
  assert(await p.locator('#writeError').isVisible());
  await p.evaluate(()=>Storage.prototype.setItem=window.savedSet);
  await p.locator('#retry').click();await p.reload();
  assert.equal(await p.locator('#title').innerText(),a.title);
  console.log('failed local storage -> retry -> reload passed');
  const servings=p.locator('#portions');
  await servings.fill('0');
  assert(await p.locator('#portionError').isVisible());
  await servings.blur();
  assert.equal(await servings.inputValue(),'4');
  await servings.fill('1');
  await servings.press('Enter');
  await p.waitForTimeout(850);
  const text=await p.locator('.item').allInnerTexts();
  console.log(text);
  assert.deepEqual(await p.locator('#list .itemCode').allTextContents(),['one','two']);
  assert.equal(await p.locator('.item').count(),4);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
  await p.screenshot({path:'output/'+tag+'.png',fullPage:true});
  const dp=p.waitForEvent('download');
  await p.locator('#csv').click();await (await dp).saveAs('output/'+tag+'.csv');
  const file=fs.readFileSync('output/'+tag+'.csv','utf8');
  for (const line of ['one,雞蛋,有機,0.28125,個','two,雞蛋,有機,0.1875,個','three,"醬油,米酒","含""有機""\n醬油",0.025,ml','four,鹽,,0.075,g']) assert(file.includes(line),line);
  await p.locator('#recipeFile').setInputFiles(payload({id:1}));
  await p.locator('#message').waitFor();
  assert.equal(await p.locator('#title').innerText(),a.title);
  await p.locator('#dismiss').click();
  await p.locator('#remove').click();
  assert(await p.locator('#csv').isDisabled());
  await p.locator('#undo').click();
  assert.equal(await servings.inputValue(),'1');
  console.log('PASS unusual decimals / duplicate names and units / quoted UTF-8 CSV / invalid recipe recovery / last recipe removal');
  await ctx.close();
});
