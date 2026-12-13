const run=require('./server.cjs');
run(async(make,url)=>{
  const page=await make(1440,900);
  console.log(url);
  await page.screenshot({path:'output/first.png',fullPage:true});
  const cards=page.getByRole('button',{name:/^加入/});
  for(let i=0;i<3;i++)await cards.first().click();
  await page.getByRole('spinbutton').nth(1).fill('3');
  await page.getByRole('spinbutton').last().fill('2');
  await page.getByRole('checkbox').first().check();
  await page.keyboard.press('Tab');
  await page.screenshot({path:'output/first-menu.png',fullPage:true});
  console.log(await page.locator('#shopping').innerText());
  await page.setViewportSize({width:320,height:640});
  await page.reload();
  await page.screenshot({path:'output/first-phone.png',fullPage:true});
  console.log('Width',await page.evaluate(()=>document.body.scrollWidth));
});

