const name = process.argv[2] || 'baseline';
require('./run.cjs')(async(browser,url)=>{
 for(const [width,height] of [[390,844],[1366,840]]) {
  const page = await browser.newPage({viewport:{width,height},hasTouch:width<600,isMobile:width<600});
  await page.goto(url);await page.waitForSelector('#paper [data-id]',{timeout:3500});
  console.log(await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight]));
  await page.screenshot({path:'output/'+name+'-'+width+'.png',fullPage:true});
  await page.close()
 }
},name==='baseline'?'input':'site');
