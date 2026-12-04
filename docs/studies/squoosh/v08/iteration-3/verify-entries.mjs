import assert from 'node:assert/strict';import {chromium} from 'playwright';import {mkdir,writeFile,readFile} from 'node:fs/promises';
const root='/home/nvidia/ping/productive-ui';
const b=await chromium.launch({headless:true,channel:'chrome',args:['--disable-dev-shm-usage']});
try{for(const [name,url,folder] of [['home','http://127.0.0.1:5840/',root+'/docs/reviews/v08/showcase/home-refinement-2'],['squoosh','http://127.0.0.1:5843/',root+'/docs/studies/squoosh/v08/iteration-3']]){
 await mkdir(folder,{recursive:true});const data=[];
 for(const [width,height] of [[1440,900],[390,640],[320,568]]){
  const c=await b.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block',acceptDownloads:true}),p=await c.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
  const r={viewport:[width,height],overflow:await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),errors};
  if(name==='home'){
   r.install=await p.locator('.hero-install').boundingBox();r.command=await p.locator('.command-line').boundingBox();r.installText=await p.locator('.hero-install').innerText();
   assert(!r.installText.includes('4 → 8'));assert.equal(await p.locator('.hero-install a').getAttribute('href'),'https://github.com/susuky/productive-ui/blob/main/docs/guide.md');
  }else{
   r.sample=await p.getByRole('button',{name:/^Large photo/}).boundingBox();r.uploadName=await p.getByRole('button',{name:'Choose an image',exact:true}).getAttribute('aria-label');r.main=await p.locator('h1').evaluate(e=>e.parentElement.getBoundingClientRect().toJSON());
   assert(r.sample.y+r.sample.height<=height,'complete first sample visible');
  }
  assert.equal(r.overflow,false);await p.screenshot({path:folder+'/after-'+width+'.png',animations:'disabled'});
  if(name==='home'){
   await c.grantPermissions(['clipboard-read','clipboard-write'],{origin:url});await p.getByRole('button',{name:'Copy installation command',exact:true}).click();
   r.clipboard=await p.evaluate(()=>navigator.clipboard.readText());assert.equal(r.clipboard,'npx skills add susuky/productive-ui --skill productive-ui');
   r.productTargets=[];for(const tab of await p.locator('.product-tabs button').all()){await tab.click();assert.equal(await tab.getAttribute('aria-pressed'),'true');r.productTargets.push(await p.locator('.stage-link').getAttribute('href'));}
   assert.equal(new Set(r.productTargets).size,3);
  }else{
   const choice=p.waitForEvent('filechooser');await p.getByRole('button',{name:'Choose an image',exact:true}).press('Enter');const chooser=await choice;await chooser.setFiles([]);r.keyboardUpload='actual file chooser opened';
   await p.getByRole('button',{name:/^Large photo/}).click();await p.waitForFunction(()=>[...document.querySelectorAll('a[download]')].filter(e=>e.href.startsWith('blob:')).length===2,null,{timeout:90000});
   await p.getByRole('button',{name:'Fit image',exact:true}).click();r.sampleOpened='actual image encoded with two downloadable images';
   if(width===390){
    const dismiss=p.locator('snack-bar button').first();if(await dismiss.isVisible())await dismiss.click();await p.locator('[data-panel-toggle]').last().click();
    const panel=p.locator('multi-panel > :nth-child(4)'),old=await p.locator('a[download]').last().getAttribute('href');
    await panel.locator('input[name=quality]').fill('55');await p.waitForFunction(old=>{const a=[...document.querySelectorAll('a[download]')].at(-1);return a&&a.href.startsWith('blob:')&&a.href!==old},old,{timeout:90000});
    const event=p.waitForEvent('download');await p.locator('a[download]').last().click();const dl=await event,path=folder+'/quality55-'+dl.suggestedFilename();await dl.saveAs(path);r.download={path,bytes:(await readFile(path)).length,filename:dl.suggestedFilename()};await p.screenshot({path:folder+'/after-working-390.png',animations:'disabled'});
   }
  }
  assert.equal(errors.length,0);data.push(r);await writeFile(folder+'/after.json',JSON.stringify(data,null,2)+'\n');await c.close();
 }
 console.log(name,data.map(x=>({width:x.viewport[0],install:x.install?.height,sampleTop:x.sample?.y,sampleBottom:x.sample?x.sample.y+x.sample.height:undefined,uploadName:x.uploadName,errors:x.errors,download:x.download})));
}}finally{await b.close();}
