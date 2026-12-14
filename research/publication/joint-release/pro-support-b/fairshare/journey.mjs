import fs from 'node:fs/promises';
const dir='.artifacts/support-b/fairshare';
const url='http://127.0.0.1:8893/apps/fairshare/';
const journal=[];
async function record(label,page,extra={}){
  const data={label,url:page.url(),viewport:page.viewportSize(),text:await page.locator('body').innerText(),
    storage:await page.evaluate(()=>JSON.parse(localStorage.getItem('fairshare.receipt'))),
    layout:await page.evaluate(()=>({innerWidth,scrollWidth:document.documentElement.scrollWidth,innerHeight,scrollHeight:document.documentElement.scrollHeight})),...extra};
  journal.push(data);
  await fs.writeFile(dir+'/journey.json',JSON.stringify(journal,null,2));
  await page.screenshot({path:dir+'/'+label+'.png',fullPage:true});
  console.log('STEP',label,JSON.stringify({net:await page.locator('#net').innerText(),match:await page.locator('#match').innerText(),exportDisabled:await page.locator('#export').isDisabled(),layout:data.layout,...extra}));
  return data;
}
function check(condition,message){if(!condition)throw Error(message);}
function cents(s){const neg=s.startsWith('-')?-1:1;const [a,b]=s.replace('-','').split('.');return neg*(Number(a)*100+Number(b));}
async function download(page,trigger,name){
  const pending=page.waitForEvent('download');await trigger();const file=await pending;await file.saveAs(dir+'/'+name);return fs.readFile(dir+'/'+name,'utf8');
}
export async function run(session,chromium){
 let page=session.page,ctx=session.ctx,mobile; let stage='start';
 const browserErrors=[]; page.on('pageerror',e=>browserErrors.push(String(e)));
 try {
  await page.getByRole('button',{name:'Start a receipt',exact:true}).click();
  await page.getByLabel('Receipt name',{exact:true}).fill('Three friends Sunday lunch');
  await page.getByLabel('Printed total',{exact:true}).fill('28.73');
  await page.getByLabel('Diner name',{exact:true}).nth(0).fill('Mina');
  await page.getByLabel('Diner name',{exact:true}).nth(1).fill('Jo');
  await page.getByRole('button',{name:'+ Add diner',exact:true}).click();
  await page.getByLabel('Diner name',{exact:true}).nth(2).fill('Kai');
  await page.getByRole('button',{name:'Start receipt',exact:true}).click();
  for(const [name,price,shares] of [['Rice','10.01',[1,1,1]],['Dumplings','13.37',[2,1,0]],['Tea','6.52',[0,0,1]],['Service','2.96',[1,1,1]]]){
    stage='add-'+name;
    await page.getByRole('button',{name:'+ Add item',exact:true}).click();
    await page.getByLabel('Dish or shared cost',{exact:true}).fill(name);
    await page.getByLabel('Price · USD',{exact:true}).fill(price);
    for(let i=0;i<3;i++)await page.locator('#share'+i).fill(String(shares[i]));
    await page.getByRole('button',{name:'Add item',exact:true}).click();
    check(!(await page.locator('dialog').isVisible()),'Item did not save: '+name);
  }
  stage='fixed-discount';
  await page.locator('#discount').click();
  await page.getByLabel('Discount',{exact:true}).fill('4.13');
  await page.getByRole('button',{name:'Apply discount',exact:true}).click();
  await page.locator('#diners [data-person="0"]').click();
  const original=await record('03-complete-desktop',page);
  check(await page.locator('#net').innerText()==='$28.73','Expected receipt total 28.73');
  check(!(await page.locator('#export').isDisabled()),'CSV should be enabled for matched receipt');
  const csv=await download(page,()=>page.locator('#export').click(),'03-split.csv');
  const rows=csv.replace(/^\uFEFF/,'').trim().split(/\r?\n/).map(line=>[...line.matchAll(/"((?:[^"]|"")*)"/g)].map(m=>m[1].replaceAll('""','"')));
  for(const row of rows.slice(1)) check(row.slice(3).map(cents).reduce((a,b)=>a+b,0)===cents(row[2]),'CSV line does not reconcile: '+row[1]);
  check(cents(rows.at(-1)[2])===2873,'CSV does not equal printed bill');
  await page.getByRole('button',{name:'Files',exact:true}).click();
  const json=await download(page,()=>page.getByRole('button',{name:'Download JSON',exact:true}).click(),'03-receipt.json');
  check(JSON.stringify(JSON.parse(json).bill)===JSON.stringify(original.storage.bill),'Downloaded JSON changed the bill');
  stage='edit-and-reopen';
  await page.locator('[data-item="3"]').click();
  await page.getByLabel('Price · USD',{exact:true}).fill('2.97');
  await page.getByRole('button',{name:'Save item',exact:true}).click();
  const changed=await record('04-edited-service',page);
  check(await page.locator('#net').innerText()==='$28.74','Edited total is wrong');
  await ctx.close();
  ctx=await chromium.launchPersistentContext(dir+'/profile-desktop',{headless:true,viewport:{width:1440,height:900},acceptDownloads:true});
  session.ctx=ctx;page=ctx.pages()[0]||await ctx.newPage();session.page=page;
  page.on('pageerror',e=>browserErrors.push(String(e)));
  await page.goto(url,{waitUntil:'networkidle'});
  const reopened=await record('05-reopened-desktop',page);
  check(JSON.stringify(reopened.storage)===JSON.stringify(changed.storage),'Closing and reopening changed saved work');
  await page.locator('#undo').click();
  const undone=await record('06-undo-after-reopen',page);
  check(JSON.stringify(undone.storage.bill)===JSON.stringify(original.storage.bill),'Undo after reopening did not restore prior bill');
  stage='transfer-mobile';
  mobile=await chromium.launchPersistentContext(dir+'/profile-mobile',{headless:true,viewport:{width:390,height:640},isMobile:true,hasTouch:true,acceptDownloads:true});
  const mp=mobile.pages()[0]||await mobile.newPage();
  mp.on('pageerror',e=>browserErrors.push(String(e)));
  await mp.goto(url,{waitUntil:'networkidle'});
  const chooser=mp.waitForEvent('filechooser');
  await mp.getByRole('button',{name:'Open JSON',exact:true}).click();
  await (await chooser).setFiles(dir+'/03-receipt.json');
  await mp.locator('#work').waitFor({state:'visible'});
  const imported=await record('07-transfer-mobile-390',mp);
  check(JSON.stringify(imported.storage)===JSON.stringify(JSON.parse(json)),'Transferred JSON did not preserve work/history/detail');
  await mp.setViewportSize({width:320,height:568});
  const small=await record('08-transfer-mobile-320',mp);
  check(small.layout.scrollWidth<=320,'Horizontal page overflow at 320px');
  stage='mobile-percentage-and-undo';
  await mp.locator('#discount').click();
  await mp.getByLabel('Apply as',{exact:true}).selectOption('percent');
  await mp.getByLabel('Discount',{exact:true}).fill('12.50');
  await mp.getByRole('button',{name:'Apply discount',exact:true}).click();
  const percent=await record('09-percentage-mobile-320',mp);
  check(await mp.locator('#net').innerText()==='$28.75','12.50 percent on 32.86 should produce 28.75');
  await mp.locator('#undo').click();
  const percentUndo=await record('10-mobile-undo',mp);
  check(JSON.stringify(percentUndo.storage.bill)===JSON.stringify(original.storage.bill),'Mobile Undo did not restore fixed discount');
  const mobileCSV=await download(mp,()=>mp.locator('#export').click(),'10-mobile-split.csv');
  check(mobileCSV===csv,'Mobile CSV differs after transfer and Undo');
  await mp.locator('#undo').click();
  const transferredUndo=await record('11-transferred-history-undo',mp);
  check(transferredUndo.storage.bill.discount===0,'Transferred Undo history did not restore pre-discount bill');
  await mp.reload({waitUntil:'networkidle'});
  const mobileReload=await record('12-mobile-reload',mp);
  check(JSON.stringify(mobileReload.storage)===JSON.stringify(transferredUndo.storage),'Mobile reload changed restored history state');
  await fs.writeFile(dir+'/journey-result.json',JSON.stringify({status:'completed',browserErrors,receiptTotal:2873,csvRows:rows,checks:['assigned uneven and shared dishes','fixed discount reconciled to printed total','CSV every row and final total reconcile','JSON matches persisted bill','browser close and reopen preserves bill/history/detail','Undo after reopening restores bill','JSON transfer preserves history/detail','390 and 320 mobile layout','percentage half-up result','mobile Undo and CSV match','transferred history Undo and reload']},null,2));
  console.log('JOURNEY_COMPLETED',JSON.stringify({browserErrors,csvRows:rows}));
 }catch(error){
  console.log('JOURNEY_FAILURE',stage,String(error));
  await fs.writeFile(dir+'/first-failure.json',JSON.stringify({stage,error:String(error),browserErrors,journal},null,2));
  await page.screenshot({path:dir+'/first-failure.png',fullPage:true}).catch(()=>{});
  throw error;
 }finally{if(mobile)await mobile.close();}
}