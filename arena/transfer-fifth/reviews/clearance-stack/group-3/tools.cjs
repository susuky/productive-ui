const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const base=path.resolve(__dirname,'../..'),codes=['Z01','Z31','Z03','Z26'],dims=[[1440,900],[390,640],[320,480]];
const launch=()=>chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox']});
async function open(br,a,w,h){
 const ctx=await br.newContext({acceptDownloads:true,locale:'en-US',viewport:{width:w,height:h},hasTouch:w!==1440,isMobile:w!==1440,deviceScaleFactor:1,offline:true});
 const p=await ctx.newPage(),errors=[];p.setDefaultTimeout(2500);
 p.on('pageerror',e=>errors.push(String(e)));p.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
 await p.goto(pathToFileURL(path.join(base,a,'index.html')).href);
 const click=loc=> w===1440?loc.click():loc.tap();
 const btn=(name,root=p)=>root.getByRole('button',{name,exact:true});
 async function load(file){
   if(a==='Z01')await click(p.locator('#files'));
   const imp=btn(a==='Z01'?'Import JSON':'Import');
   if(a==='Z03') {await click(imp); await p.locator('input[type=file]:visible').setInputFiles(file)}
   else{const [chooser]=await Promise.all([p.waitForEvent('filechooser'),click(imp)]);await chooser.setFiles(file)}
   await p.waitForTimeout(170)
 }
 async function field(row,n='Nominal'){
   if(a==='Z01'){await click(p.getByText(row,{exact:true}).first());return p.locator('#in-'+n.toLowerCase())}
   return p.locator('input[aria-label*="'+n+'"][aria-label*="'+(a==='Z26'?('row '+{'w-32':4,'w-31':3,'cs-1':1,'br-2':2,'s-1':5}[row]):row)+'"]');
 }
 const state=()=>p.evaluate(()=>({title:document.title,w:innerWidth,h:innerHeight,fullWidth:document.documentElement.scrollWidth,scrollY,focus:document.activeElement.getAttribute('aria-label')||document.activeElement.id,text:document.body.innerText,fields:[...document.querySelectorAll('input,select')].filter(e=>e.offsetWidth).map(e=>[e.id||e.getAttribute('aria-label')||e.name,e.value])}));
 return {ctx,p,errors,click,btn,load,field,state}
}
module.exports={base,fs,path,codes,dims,launch,open};

