const {targets,host,context,printJSON,cmp}=require('./start.cjs'),fs=require('node:fs'),path=require('node:path');
async function run(browser,url,t,width,height){
 const dir=path.join(__dirname,process.env.OUT||'scenarios',t.alias,String(width));fs.mkdirSync(dir,{recursive:true});
 const f=s=>path.join(dir,s),record={alias:t.alias,width,height,started:new Date().toISOString(),pages:{},downloads:[],dialogs:[]};
 let c,p;const hit=el=>width<500?el.tap():el.click(), button=name=>p.getByRole('button',{name}).first(), click=name=>hit(button(name));
 async function reset(){
  if(c)await c.close();
  c=await context(browser,width,height);p=await c.newPage();p.setDefaultTimeout(4000);
  p.on('dialog',async d=>{record.dialogs.push(d.message());await d.dismiss()});await p.goto(url,{waitUntil:'networkidle'});
 }
 async function shot(label){
  await p.waitForTimeout(160);
  const snap=await p.locator('body').ariaSnapshot();
  record.pages[label]={aria:snap,url:p.url().replace(new URL(url).origin,''),text:await p.locator('body').innerText()};
  await p.screenshot({path:f(label+'.png'),fullPage:true,animations:'disabled'});printJSON(f('events.json'),record);
 }
 async function download(name){
   const pending=p.waitForEvent('download');pending.catch(()=>{});await click(/^CSV/);const d=await pending;await d.saveAs(f(name+'.csv'));record.downloads.push(name+'.csv');
   await click(/^Files/);const next=p.waitForEvent('download');next.catch(()=>{});await click(/^Download JSON/);const file=await next;await file.saveAs(f(name+'.json'));record.downloads.push(name+'.json');
   if(await button('Close').isVisible())await click('Close');
 }
 async function printed(amount){
    await click(/Edit receipt and diners/);await p.getByRole('textbox',{name:'Printed total'}).fill(amount);await click(/^Save changes/);
 }
 try{
  await reset();await click(/Try Sunday noodles/i);await click(/^Discount/);
  await p.getByRole('combobox',{name:'Apply as'}).selectOption({label:'Percentage (%)'});
  await p.getByRole('textbox',{name:'Discount',exact:true}).fill('12.50');await click(/^Apply discount/);
  record.blockedMismatch=await button(/^CSV/).isDisabled();await shot('percentage-mismatch');
  await printed('38.06');await shot('percentage');await download('percentage');
  await reset();await click(/Try Sunday noodles/i);await click(/^\+ Add item/);
  await p.getByRole('textbox',{name:'Dish or shared cost'}).fill('Service charge');await p.getByRole('textbox',{name:/Price/}).fill('6.00');
  await click(/^Add item$/);await shot('six-default');
  const group=p.getByRole('group',{name:'Service charge'});
  const all=group.getByRole('button',{name:/All/});
  record.beforeAll=await all.getAttribute('aria-pressed');await hit(all);record.afterAll=await all.getAttribute('aria-pressed');await shot('six-all');
  if(record.afterAll==='false')await hit(all);
  await printed('46.50');await shot('six-final');await download('six');
  if(t.alias==='P02'){
    await click('Files');await hit(p.getByRole('link',{name:'Fees & discounts'}));await p.waitForLoadState('networkidle');
    await hit(p.getByRole('link',{name:/Try this/}));await p.waitForLoadState('networkidle');await shot('cta-existing');
    await reset();await hit(p.getByRole('link',{name:/Check a /}));await hit(p.getByRole('link',{name:/Try this/}));await p.waitForLoadState('networkidle');
    await shot('cta-fresh');if(await button(/^CSV/).isVisible())await download('deep-link');
  }
  if(t.alias==='P06'){
    await hit(p.locator('summary:visible').filter({hasText:/^How/}).first());
    await hit(p.getByRole('link',{name:'Worked examples'}));await shot('working-example');
    await p.reload({waitUntil:'networkidle'});await shot('after-example');
  }
  record.completed=true;
 }catch(e){record.error=e.message;try{await shot('failure')}catch{}}
 finally{record.ended=new Date().toISOString();printJSON(f('events.json'),record);console.log(t.alias,width,record.completed,record.beforeAll,record.afterAll,record.blockedMismatch,record.downloads,record.dialogs,record.error);if(c)await c.close()}
}
(async()=>{for(const t of targets)await host(t,async(browser,url)=>{for(const [w,h] of cmp.viewports)await run(browser,url,t,w,h)})})();
