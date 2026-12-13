const run=require('./server.cjs');
const fs=require('fs');
const phase=process.argv[2], out=f=>'output/'+phase+'-'+f;
const issues=[];
function test(label,valid,observed){
  console.log(valid?'PASS':'FAIL',label,observed);
  if(!valid)issues.push(label);
}
const rec={id:'custom',title:'田園蔬菜與新鮮菇類燉飯',servings:4,ingredients:[
  {itemId:'green,"onion"',name:'青蔥, "宜蘭"',variant:'新鮮',quantity:1.25,unit:'g'},
  {itemId:'green,"onion"',name:'青蔥, "宜蘭"',variant:'新鮮',quantity:0.25,unit:'g'},
  {itemId:'b',name:'芝麻',variant:'黑',quantity:0.0000004,unit:'g'}
]};
run(async make=>{
  const p=await make(1366,768);
  await p.locator('#workspace').setInputFiles('output/before-work.json');
  await p.locator('.active').waitFor();
  const csv=await p.locator('#csv').boundingBox();
  test('Desktop CSV fully visible immediately after opening work file',csv.y+csv.height<=768, {csv,scrollY:await p.evaluate(()=>scrollY)});
  await p.screenshot({path:out('desktop-restore.png')});
  const phone=await make(320,568,true);
  await phone.locator('#workspace').setInputFiles('output/before-work.json');
  await phone.locator('.active').waitFor();
  const [work]=await Promise.all([phone.waitForEvent('download'),phone.locator('#save').tap()]);
  await work.saveAs(out('roundtrip.json'));
  const order=f=>JSON.parse(fs.readFileSync(f)).plan.map(x=>x.id).join(',');
  const current=order(out('roundtrip.json'));
  test('Opening on mobile preserves plan order in exported work file',current===order('output/before-work.json'),current);
  await phone.locator('#recipes').setInputFiles({name:'custom.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(rec))});
  await phone.getByRole('button',{name:'加入'+rec.title}).tap();
  const qty=phone.getByRole('spinbutton',{name:rec.title+'份數'});
  await qty.fill('12.25');
  await qty.blur();
  const box=await qty.evaluate(el=>({available:el.clientWidth,content:el.scrollWidth}));
  test('4-digit decimal serving quantity fits at 320px',box.content<=box.available,box);
  await phone.screenshot({path:out('long-name.png')});
  await phone.getByRole('button',{name:/購物清單/}).tap();
  const [extra]=await Promise.all([phone.waitForEvent('download'),phone.locator('#csv').tap()]);
  await extra.saveAs(out('edge.csv'));
  const rows=fs.readFileSync(out('edge.csv'),'utf8').trim().split('\r\n');
  const onion=rows.find(x=>x.includes('green'));
  const sesame=rows.find(x=>x.includes('芝麻'));
  test('CSV escapes quotes and commas and combines repeated ingredient lines',onion==='"green,""onion""","青蔥, ""宜蘭""",新鮮,4.59375,g',onion);
  test('Decimal notation kept for small values',sesame==='b,芝麻,黑,0.000001225,g',sesame);
  await qty.fill('1');
  await phone.getByRole('button',{name:/購物清單/}).tap();
  const tiny=await phone.locator('.grocery').filter({hasText:'芝麻'}).locator('.amount').innerText();
  test('Small positive quantities remain readable decimals',tiny.replace(/\s/g,'')==='0.0000001g',tiny);
  for(const w of [320,360,375,390,412,560,580,600,768,810,930,1024,1280]){
    await phone.setViewportSize({width:w,height:740});
    const x=await phone.evaluate(()=>document.documentElement.scrollWidth);
    test('Page within viewport '+w,x===w,x);
  }
  console.log('Issues',issues);
  if(issues.length)process.exitCode=1;
});
