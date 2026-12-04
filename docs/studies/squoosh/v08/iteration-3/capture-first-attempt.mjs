import {chromium} from 'playwright';import {mkdir,writeFile} from 'node:fs/promises';
const root='/home/nvidia/ping/productive-ui';
const b=await chromium.launch({headless:true,channel:'chrome',args:['--disable-dev-shm-usage']});
try{for(const [name,url,folder] of [['home','http://127.0.0.1:5840/',root+'/docs/reviews/v08/showcase/home-refinement-2'],['squoosh','http://127.0.0.1:5843/',root+'/docs/studies/squoosh/v08/iteration-3']]){
 await mkdir(folder,{recursive:true});const data=[];
 for(const [width,height] of [[1440,900],[390,640],[320,568]]){
  const c=await b.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'}),p=await c.newPage();
  await p.goto(url);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
  const r={viewport:[width,height],overflow:await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)};
  if(name==='home'){r.install=await p.locator('.hero-install').boundingBox();r.command=await p.locator('.command-line').boundingBox();r.installText=await p.locator('.hero-install').innerText();}
  else{r.sample=await p.getByRole('button',{name:'Large photo',exact:true}).boundingBox();r.uploadName=await p.locator('button').filter({has:p.locator('svg')}).first().getAttribute('aria-label');r.main=await p.locator('h1').evaluate(e=>e.parentElement.getBoundingClientRect().toJSON());}
  await p.screenshot({path:folder+'/before-'+width+'.png',animations:'disabled'});data.push(r);await c.close();
 }
 await writeFile(folder+'/before.json',JSON.stringify(data,null,2)+'\n');
 console.log(name,data.map(x=>({width:x.viewport[0],install:x.install?.height,sampleTop:x.sample?.y,sampleBottom:x.sample?x.sample.y+x.sample.height:undefined,uploadName:x.uploadName})));
}}finally{await b.close();}
