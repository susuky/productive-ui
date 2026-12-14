const fs=require('node:fs'), path=require('node:path'), {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'), aliases=['Y15','Y20','Y36','Y04'], sizes=[[1440,900],[390,640],[320,480]], origin='http://product.test';
function write(p,x){fs.writeFileSync(p,JSON.stringify(x,null,2)+'\n')}
class Desk {
 constructor(browser,a,size,folder,log,label){
  this.browser=browser;this.a=a;this.i=aliases.indexOf(a);this.root=path.join(root,a);
  this.size=size;this.mobile=size[0]<1000;this.folder=folder;this.log=log;this.label=label;
  this.log.sessions.push(this.history={label,actions:[],errors:[],blockedRequests:[],downloads:[],print:[]})
 }
 select(...arr){return arr[this.i]}
 loc(s){return this.p.locator(s)}
 async start(){
  const [width,height]=this.size,m=this.mobile;
  const context=this.c=await this.browser.newContext({viewport:{width,height},isMobile:m,hasTouch:m,deviceScaleFactor:1,locale:'en-US',serviceWorkers:'block',acceptDownloads:true});
  await context.route('**/*',async r=>{
   let u=new URL(r.request().url()); if(u.origin!==origin){this.history.blockedRequests.push(u.href);return r.abort();}
   const file=path.resolve(this.root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
   if(!file.startsWith(this.root+'/')||!fs.existsSync(file))return r.fulfill({status:404,body:'missing'});
   return r.fulfill({path:file})
  });
  context.setDefaultTimeout(2900);
  await this.open();return this
 }
 async open(){
  const p=this.p=await this.c.newPage();
  p.on('pageerror',e=>this.history.errors.push(e.stack));
  p.on('console',m=>{if(m.type()==='error')this.history.errors.push(m.text())});
  p.on('dialog',async d=>{this.act('dialog',d.message()); await d.accept()});
  await p.goto(origin+'/');await p.waitForLoadState('load');await p.waitForTimeout(95);
  this.act('open',await this.vp())
 }
 vp(){return this.p.evaluate(()=>({innerWidth,innerHeight,scale:visualViewport.scale,visibleWidth:visualViewport.width,visibleHeight:visualViewport.height,dpr:devicePixelRatio,documentWidth:document.documentElement.scrollWidth,lang:navigator.language,touch:navigator.maxTouchPoints}))}
 async snap(stem,extra={}){
  const filename=stem+'.png';
  await this.p.waitForTimeout(70);
  const read=await this.p.evaluate(()=>({text:document.body.innerText,dialog:document.querySelector('dialog[open]')?.innerText,fields:[...document.querySelectorAll('input')].filter(e=>e.offsetWidth>0).map(e=>[e.id,e.value]),focus:document.activeElement.outerHTML.slice(0,140),scroll:scrollY}));
  await this.p.screenshot({path:path.join(this.folder,filename)});
  const data={filename,viewport:await this.vp(),...read,...extra};write(path.join(this.folder,stem+'.json'),data);
  this.act('capture',filename);return data;
 }
 act(verb,target,extra={}){this.history.actions.push({verb,target,...extra})}
 async hit(s,key=false){
  const l=this.loc(s);this.act(this.mobile?'tap':key?'keyboard':'click',s);
  await l.waitFor({state:'visible'});
  const a=this.history.actions.at(-1);
  a.visible=await l.evaluate(e=>(e.innerText||e.getAttribute('aria-label')||e.title||e.value||'').replace(/\s+/g,' ').slice(0,100));
  if(this.mobile)await l.tap();
  else if(key){
    a.tabStops=[];
    for(let n=0;n<86;n++){
      if(await l.evaluate(e=>document.activeElement===e)){a.tabStops.push('Enter');return this.p.keyboard.press('Enter')}
      await this.p.keyboard.press('Tab');a.tabStops.push(await this.p.evaluate(()=>{let e=document.activeElement;return e.id||e.getAttribute('aria-label')||e.innerText.slice(0,70)}))
    }
    throw new Error('86 Tab presses did not reach '+s)
  } else await l.click();
 }
 async event(eid){await this.hit(this.a==='Y04'?'#events [data-id="'+eid+'"]':'[data-event="'+eid+'"]')}
 async edit(id,keys=false){
  const s=this.select('button.record[data-entry="'+id+'"]','[data-edit="'+id+'"]','#pool .row[data-id="'+id+'"]','[data-row="'+id+'"] button.entry');
  if(this.a==='Y36'&&this.mobile&&!(await this.loc(s).isVisible())) {
   let b='[data-action=heat][aria-pressed=false]';if(await this.loc(b).isVisible())await this.hit(b)
  } 
  await this.hit(s,keys)
 }
 get input(){return 'dialog[open] input[type=text]'}
 async enter(value){
  const field=this.loc(this.input);await field.waitFor({state:'visible'});this.act('input',value,{was:await field.inputValue()});
  if(this.mobile){await field.tap();await field.fill(value)}
  else{if(!await field.evaluate(e=>document.activeElement===e))await field.click();await this.p.keyboard.press('Control+a'); if(value==='')await this.p.keyboard.press('Backspace');else await this.p.keyboard.type(value)}
 }
 async save(){if(this.mobile)await this.hit('dialog[open] button[type=submit]');else{this.act('key','Enter');await this.p.keyboard.press('Enter')}}
 async correct(id,v,keys=false){await this.edit(id,keys);await this.enter(v);await this.save()}
 async scratch(id){await this.edit(id);await this.hit(this.select('dialog [data-action=scratch]','#goScratch','dialog [data-action=scratch]','dialog [data-act=scratch]'))}
 async swap(){
  await this.edit('E50-S003');await this.hit(this.select('dialog [data-action=move]','#goMove','dialog [data-action=move]','dialog [data-act=move]'));
  await this.hit(this.select('.record[data-action=target][data-entry="E50-S011"]','[data-target="1,4"]','[data-action=assign][data-lane="4"]','[data-act=place][data-h="1"][data-l="4"]'))
 }
 async undo(){await this.hit(this.i===3?'[data-act=undo]':'#undo')}
 async download(kind,stem){
  await this.hit(this.select('#export','#export','#file',this.mobile?'[data-act=files]':'[data-act=export]'));
  const s=this.select('[data-action='+kind+']','#'+kind,'[data-action='+(kind==='json'?'export':'csv')+']','[data-act='+kind+']');
  const [download]=await Promise.all([this.p.waitForEvent('download',{timeout:4300}),this.hit(s)]);
  const name=stem+'.'+kind, dest=path.join(this.folder,name);
  await download.saveAs(dest);this.history.downloads.push({file:name,suggested:download.suggestedFilename(),size:fs.statSync(dest).size});return dest
 }
 async import(file){
  if(this.i===0)await this.hit('#open');
  if(this.i===2)await this.hit('#file');
  if(this.i===3&&this.mobile)await this.hit('[data-act=files]');
  const s=this.select('#file','#open','[data-action=import]',this.mobile?'dialog [data-act=import]':'header [data-act=import]');
  const [chooser]=await Promise.all([this.p.waitForEvent('filechooser',{timeout:4500}),this.hit(s)]);
  this.act('choose',path.basename(file));await chooser.setFiles(file);
  await this.hit(this.select('[data-action=confirm-import]','#accept','[data-action=replace]','[data-act=accept]'));
 }
 async close(){await this.c?.close()}
}
async function run(phase,job){
 const out=path.resolve(__dirname,phase);fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({headless:true});
 try{
 for(const a of aliases.filter(a=>!process.env.PRODUCT||process.env.PRODUCT.includes(a))){
  await Promise.all(sizes.filter(([w])=>!process.env.WIDTHS||process.env.WIDTHS.split(',').includes(String(w))).map(async size=>{
   const folder=path.join(out,a,size.join('x'));fs.mkdirSync(folder,{recursive:true});
   const log={alias:a,size,browser:browser.version(),started:new Date().toISOString(),sessions:[]},desks=[];
   const make=async label=>{const d=new Desk(browser,a,size,folder,log,label);desks.push(d);return await d.start()};
   try{await job({a,size,folder,make,log,desks})}
   catch(e){log.stopped=String(e.stack);console.error(a,size[0],log.stopped.slice(0,650));await desks.at(-1)?.snap('stopped').catch(e=>log.captureError=e.message)}
   finally{await Promise.all(desks.map(d=>d.close()));log.ended=new Date().toISOString();write(path.join(folder,'trace.json'),log);console.log(a,size[0],log.stopped?'STOP':'OK')}
  }))
 }
 } finally{await browser.close()}
}
module.exports={Desk,run,write,root,aliases,sizes};

