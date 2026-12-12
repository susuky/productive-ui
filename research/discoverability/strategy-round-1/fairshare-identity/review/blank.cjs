const {targets,host,context,printJSON,cmp}=require('./start.cjs'),fs=require('node:fs'),path=require('node:path');
async function run(browser,url,t){
 const width=320,height=568,dir=path.join(__dirname,process.env.OUT||'blank',t.alias);fs.mkdirSync(dir,{recursive:true});
 const f=s=>path.join(dir,s),record={alias:t.alias,width,height,started:new Date().toISOString(),pages:{},downloads:[]};
 const input={original:'sample',P02:'service-charge',P04:'table-fee',P06:'service'}[t.alias];
 const recipe=JSON.parse(fs.readFileSync(path.join(__dirname,'links',t.alias,'320',input+'.json'),'utf8'));
 const c=await context(browser,width,height),p=await c.newPage();p.setDefaultTimeout(4000);
 const button=name=>p.getByRole('button',{name}).first(), click=name=>button(name).tap(),fill=(name,val)=>p.getByRole('textbox',{name}).first().fill(val);
 async function shot(label){
  await p.waitForTimeout(140);
  record.pages[label]={aria:await p.locator('body').ariaSnapshot(),text:await p.locator('body').innerText()};
  await p.screenshot({path:f(label+'.png'),fullPage:true,animations:'disabled'});printJSON(f('events.json'),record);
 }
 async function download(name){
   for(const ext of ['csv','json']){
    if(ext==='json')await click(/^Files/);
    const pending=p.waitForEvent('download');pending.catch(()=>{});await click(ext==='csv'?/^CSV/:/^Download JSON/);const d=await pending;await d.saveAs(f(name+'.'+ext));record.downloads.push(name+'.'+ext);
    if(await button('Close').isVisible())await click('Close');
   }
 }
 const dollars=n=>(n/100).toFixed(2);
 async function discount(mode,value){
   await click(/^\+? ?Discount/);await p.getByRole('combobox',{name:'Apply as'}).selectOption({label:mode==='percent'?'Percentage (%)':'USD amount'});
   await fill(/^Discount$/,value);await click(/^Apply discount/);
 }
 try{
  await p.goto(url,{waitUntil:'networkidle'});await click(/^Start a receipt/);
  await fill('Receipt name',recipe.name);await fill('Printed total',dollars(recipe.expected));
  if(recipe.people.length>2)await click(/Add diner/);
  for(const [i,who] of recipe.people.entries())await p.getByRole('textbox',{name:'Diner name'}).nth(i).fill(who);
  await shot('names');await click(/^Start receipt/);
  for(const item of recipe.items){
   await click(/^\+ Add item/);await fill('Dish or shared cost',item.name);await fill(/Price/,dollars(item.amount));
   for(const [i,weight] of item.shares.entries())await p.getByRole('spinbutton',{name:recipe.people[i]}).fill(String(weight));
   await shot('new-'+item.name.replaceAll(' ','-'));await click(/^Add item$/);
  }
  await shot('before');record.blocked=await button(/^CSV/).isDisabled();await discount(recipe.mode,dollars(recipe.discount));await shot('finished');await download('actual');
  if(t.alias==='P02'){
   await p.getByRole('group',{name:'Service charge'}).getByRole('button',{name:/Kai/}).tap();
   await shot('fee-two');await download('fee-two');
   await click(/^Undo/);await discount('amount','3.16');await shot('fixed');await download('fixed');
  }
  if(t.alias==='P06'){
   await click(/^Service charge/);
   await p.getByRole('spinbutton',{name:'Jo'}).fill('2');await p.getByRole('spinbutton',{name:'Kai'}).fill('0');await click(/^Save item/);
   await shot('weighted');await download('weighted');await click(/^Undo/);await discount('percent','12.50');await shot('percent-with-fee');
  }
  await p.reload({waitUntil:'networkidle'});await shot('reopened');await click(/^Undo/);await shot('undo');
  record.completed=true;
 }catch(e){record.error=e.message;try{await shot('failure')}catch{}}
 finally{record.ended=new Date().toISOString();printJSON(f('events.json'),record);console.log(t.alias,record.completed,record.blocked,record.downloads,record.error);await c.close()}
}
(async()=>{for(const t of targets)await host(t,(browser,url)=>run(browser,url,t))})();
