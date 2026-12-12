const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch();
  for(const [w,h] of [[1366,768],[320,568],[390,844]]) for(const layout of ['A','B']){
    const page=await browser.newPage({viewport:{width:w,height:h}});
    page.on('pageerror',e=>console.error(e));
    await page.goto('file://'+process.cwd()+'/app/index.html');
    if(layout==='B') await page.addStyleTag({content:'#workspace{grid-template-columns:minmax(0,1fr)} #editor{grid-row:1;display:grid;grid-template-columns:1fr 2fr;gap:8px 18px} #position{display:flex;flex-wrap:wrap;gap:8px} .coordinates{margin:0;width:200px} .measure{margin:0;grid-row:2} .memo{padding:0;margin:0} .origin{display:none} @media(max-width:660px){#editor{display:block}.coordinates{width:100%}}'});
    await page.screenshot({path:'checks/'+layout+w+'.png',fullPage:true});
    await page.fill('#x','55');
    await page.click('#move');
    console.log(w,layout,await page.locator('.tile[data-piece=P01]').getAttribute('aria-label'));
    await page.screenshot({path:'checks/'+layout+w+'-move.png'});
    await page.close();
  }
  await browser.close();
})()
