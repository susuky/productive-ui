const {run,paths}=require('./runtime.cjs');
const tag=process.argv[2]||'first';
run(async(browser,url)=>{
  const p=await browser.newPage({viewport:{width:1350,height:846}});
  p.setDefaultTimeout(3500);
  p.on('pageerror',e=>console.log(e));
  p.on('console',m=>{if(m.type()==='error')console.log(m.text())});
  const capture=async file=>{await p.waitForTimeout(160);await p.screenshot({path:'output/'+tag+'-'+file+'.png'}); console.log(file,await p.evaluate(()=>[innerWidth,document.body.scrollWidth,document.body.scrollHeight]))};
  await p.goto(url);
  await capture('welcome');
  await p.setViewportSize({width:320,height:568});
  await capture('small');
  await p.setViewportSize({width:1350,height:846});
  await p.locator('#recipeFile').setInputFiles(paths);
  for(let i=0;i<3;i++) {await p.locator('.addRow').first().click();if(i===0) await p.locator('#more').click()}
  await p.locator('.addRow').first().click();
  await p.locator('#portions').fill('3');await p.locator('#portions').blur();
  await p.waitForTimeout(820);
  for(const [width,height] of [[1350,846],[992,720],[390,844],[320,568]]) {
    await p.setViewportSize({width,height});
    await capture('state-'+width);
  }
  await p.locator('#choose').click();
  await capture('drawer');
});
