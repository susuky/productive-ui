const {targets,host,context,printJSON,cmp}=require('./start.cjs'),fs=require('node:fs'),path=require('node:path');
const selected=process.argv.slice(2),out=path.resolve(__dirname,process.env.OUT||'roundtrip');
const started=new Date().toISOString();
async function run(browser,url,t,width,height){
 const dir=path.join(out,t.alias,String(width));fs.mkdirSync(dir,{recursive:true});
 const f=s=>path.join(dir,s),record={alias:t.alias,width,height,started:new Date().toISOString(),browser:browser.version(),screens:{},downloads:[],issues:[],requests:[]};
 let c,p;
 async function reset(){
  if(c)await c.close();
  c=await context(browser,width,height);p=await c.newPage();p.setDefaultTimeout(3500);
  p.on('pageerror',e=>record.issues.push(e.message));
  p.on('response',r=>record.requests.push([r.status(),r.url().replace(new URL(url).origin,'')]));
  p.on('dialog',async d=>{record.issues.push(['Dialog',d.message()]);await d.accept()});
  await p.goto(url,{waitUntil:'networkidle'});
 }
 const by=(name,role='button',exact=false)=>p.getByRole(role,{name,exact}).first();
 const hit=async el=>{if(width<500)await el.tap();else await el.click();};
 const press=async (name,role='button',exact=false)=>await hit(by(name,role,exact));
 async function shot(name,fullPage=false){
    await p.waitForTimeout(130);
    const ui=await p.evaluate(()=>({
     title:document.title,description:document.querySelector('meta[name=description]')?.content,canonical:document.querySelector('link[rel=canonical]')?.href, 
     links:[...document.querySelectorAll('a')].filter(a=>a.offsetWidth).map(a=>({label:a.innerText,href:a.getAttribute('href'),download:a.getAttribute('download'),x:Math.round(a.getBoundingClientRect().x),y:Math.round(a.getBoundingClientRect().y)})),
     text:document.body.innerText,scrollWidth:document.documentElement.scrollWidth,bodyHeight:document.documentElement.scrollHeight,scrollY,
     overflow:[...document.querySelectorAll('*')].filter(e=>e.offsetWidth&&(e.getBoundingClientRect().right>innerWidth+1||e.getBoundingClientRect().left<-1)).map(e=>[e.tagName,e.className,e.innerText?.slice(0,35)]),
     jsonld:[...document.querySelectorAll('script[type="application/ld+json"]')].map(el=>el.textContent)
    }));
    const snap=await p.locator('body').ariaSnapshot();
    record.screens[name]={...ui,aria:snap};
    if(ui.scrollWidth>width+1)record.issues.push([name,'horizontal overflow',ui.scrollWidth]);
    await p.screenshot({path:f(name+'.png'),fullPage,animations:'disabled'});
    if(!fullPage&&ui.bodyHeight>height&&['01-landing','02-sample','04-explanation','07-shared','10-reopened','13-transferred'].includes(name))
      await p.screenshot({path:f(name+'-full.png'),fullPage:true,animations:'disabled'});
    printJSON(f('run.json'),record);
 }
 async function dl(name,b){
    const pending=p.waitForEvent('download',{timeout:5000});pending.catch(()=>{});
    await press(b);
    const d=await pending;
    await d.saveAs(f(name));record.downloads.push({file:name,suggested:d.suggestedFilename(),bytes:fs.statSync(f(name)).size});
 }
 const close=async()=>{if(await by('Close','button',true).isVisible())await press('Close','button',true);};
 const files=async()=>await press(/^Files/);
 async function exportPair(label){
  await dl(label+'.csv',/^CSV/);
  await files();
  if(label==='sample')await shot('05-files');
  await dl(label+'.json',/^Download JSON/);
  await close();
 }
 try{
   await reset();await shot('01-landing');
   await press(/Try Sunday noodles/i);await shot('02-sample');
   for(const person of ['Ash','Kai']){
    await press(new RegExp('^'+person+' \\$'));await shot('03-'+person);
   }
   await hit(p.locator('summary:visible').filter({hasText:/^How/}).first());await p.locator('summary:visible').filter({hasText:/^How/}).first().evaluate(el=>el.scrollIntoView({block:'center'}));
   await shot('04-explanation');
   await exportPair('sample');
   await press(/^\+ Add item/);await shot('06-add');
   await by('Dish or shared cost','textbox').fill('Table charge');
   await by(/Price/,'textbox').fill('1.55');
   await press('Everyone','button',true);await press('Add item','button',true);
   await shot('07-shared');
   await press(/^Discount/);
   await by('Apply as','combobox').selectOption({label:'Percentage (%)'});
   await by('Discount','textbox',true).fill('10');await shot('08-discount');
   await press(/^Apply discount/);await shot('08-mismatch');
   await press(/Edit receipt and diners/);
   await by('Receipt name','textbox').fill('Table for three');
   await by('Printed total','textbox').fill('40.54');await press('Save changes');
   await shot('09-saved');
   await p.reload({waitUntil:'networkidle'});await shot('10-reopened');
   await exportPair('edited');
   await reset();await shot('11-empty');
   const picker=p.waitForEvent('filechooser');picker.catch(()=>{});
   await press('Open JSON','button',true);await (await picker).setFiles(f('edited.json'));await shot('12-import');
   const confirm=p.getByRole('button',{name:/^(Open|Import|Replace|Load)( receipt| JSON| file)?$/i}).first();
   if(await p.getByRole('dialog').isVisible()&&await confirm.isVisible())await hit(confirm);
   await shot('13-transferred');
   await exportPair('imported');await shot('14-end');
   record.completed=true;
 }catch(error){
   record.error=error.message;
   console.log(t.alias,width,error.message);
   try{await shot('failure')}catch{}
 }finally{
   record.ended=new Date().toISOString();
   printJSON(f('run.json'),record);
   if(c)await c.close();
   console.log(t.alias,width,record.completed||'FAILED',record.downloads.map(d=>[d.file,d.bytes]),record.issues);
 }
}
(async()=>{
  for(const t of targets.filter(t=>selected.length===0||selected.includes(t.alias))){
    await host(t,async(browser,url)=>{for(const [w,h] of cmp.viewports)await run(browser,url,t,w,h)});
  }
})();
