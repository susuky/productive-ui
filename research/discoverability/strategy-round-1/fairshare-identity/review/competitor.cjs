const path=require('node:path'),fs=require('node:fs');
const {chromium}=require(process.env.PUI_MODULES?path.join(process.env.PUI_MODULES,'playwright'):'playwright');
(async()=>{
 const url='https://tools.knittinghiyori.com/bill-split-calculator/',dir=path.join(__dirname,process.env.OUT||'competitor');
 fs.mkdirSync(dir,{recursive:true});const result={started:new Date().toISOString(),url,people:['Jo','Ash'],currency:'USD',serviceRate:0,items:[['Noodles',20,'Jo'],['Rice',10,'Ash'],['Table fee',10,'All']],discount:8,printed:32};
 const browser=await chromium.launch({headless:true});
 const p=await browser.newPage({viewport:{width:1190,height:845},locale:'zh-TW'});p.setDefaultTimeout(5000);
 try{
  result.status=(await p.goto(url,{waitUntil:'domcontentloaded',timeout:17000})).status();result.landed=p.url();result.title=await p.title();
  await p.locator('#bs-cur').selectOption(result.currency);
  await p.locator('#bs-mname').fill(result.people.join(','));
  await p.locator('#bs-madd').click();
  await p.locator('button[data-v="0"][aria-pressed]').filter({hasText:'不收'}).click();
  for(const [name,amount,who] of result.items){
    await p.locator('#bs-iname').fill(name);
    await p.locator('#bs-iprice').fill(String(amount));
    if(who==='All')await p.locator('#bs-iall').click();else await p.locator('button[data-v]').filter({hasText:who}).first().click();
    await p.locator('#bs-iadd').click();
  }
  await p.locator('#bs-dc').fill(String(result.discount));
  await p.locator('#bs-bill').fill(String(result.printed));await p.locator('#bs-bill').blur();
  await p.waitForTimeout(350);const body=await p.locator('body').innerText();
  const money=body.split('每人明細').at(-1).split('分享結果')[0];result.perDiner=money.match(/US\$\d+\.\d+/g);
  result.totalVisible=body.includes('US$32.00');result.rowInputs=body.includes('Table fee')&&body.includes('Noodles')&&body.includes('Rice');
  const detail=p.getByText('每人明細',{exact:true}).first();if(await detail.isVisible())await detail.evaluate(el=>el.scrollIntoView({block:'center'}));
  await p.screenshot({path:path.join(dir,'output.png')});
 }catch(e){result.error=e.message;await p.screenshot({path:path.join(dir,'error.png')})}
 finally{result.ended=new Date().toISOString();fs.writeFileSync(path.join(dir,'test.json'),JSON.stringify(result,null,2)+'\n');console.log(result);await browser.close()}
})();
