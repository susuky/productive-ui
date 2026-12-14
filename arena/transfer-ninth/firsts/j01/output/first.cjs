require('./run.cjs')(async({page,act,width,phone})=>{
  await page.screenshot({path:'output/first-'+width+'.png'});
  console.log(await page.locator('.measure').first().innerText(),await page.locator('#inventory').textContent());
  await act('[data-do=sheet]');
  if(!phone)await page.pdf({path:'output/first-print.pdf',format:'A4'});
  await act('[data-do=close]');
  if(phone)await act('[data-section=stock]');
  console.log('stock positions',await page.locator('#stock').boundingBox());
  await act('[data-section=setup]');
  console.log('setup',await page.locator('#breakdown').innerText());
});
