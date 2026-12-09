import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import {spawn} from 'node:child_process';
const base='/home/nvidia/ping/productive-ui', own=base+'/.artifacts/actual-refinement-338', ev=base+'/evidence/v08/actual-refinement-338';
const browser='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome', node='/home/nvidia/.nvm/versions/node/v24.15.0/bin/node';
const outputs=[];
for(const cfg of [{label:'before',port:26640,tree:'before',state:'runtime-before',profile:'profile-before'},{label:'after',port:26644,tree:'frozen',state:'runtime-clean-original',profile:'profile-clean-original'}]){
 const root=own+'/'+cfg.tree, origin='http://127.0.0.1:'+cfg.port;
 const args=[root+'/review-tools/launch-atlas.py','--backend-root',root+'/atlas-source','--dist',root+'/atlas-dist','--state',own+'/'+cfg.state,'--port',String(cfg.port)];
 const server=spawn('python3',args,{cwd:base,env:{...process.env,NODE_BINARY:node},stdio:['ignore','pipe','pipe']});let log='';server.stdout.on('data',b=>log+=b);server.stderr.on('data',b=>log+=b);const exit=new Promise(resolve=>server.once('exit',(code,signal)=>resolve({code,signal})));
 let context;
 try{
  let ready=false;for(let i=0;i<60;i++){try{let r=await fetch(origin);if(r.ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}if(!ready)throw Error('owned server not ready');
  context=await chromium.launchPersistentContext(own+'/'+cfg.profile,{executablePath:browser,headless:true,viewport:{width:1440,height:900},hasTouch:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  const page=context.pages()[0]||await context.newPage();page.setDefaultTimeout(10000);await page.goto(origin+'/#/overview');await page.getByRole('heading',{name:'Today',exact:true}).waitFor();await page.waitForFunction(()=>getComputedStyle(document.querySelector('.overview-page')).opacity==='1');
  const settings=await context.newPage();await settings.goto('chrome://settings/appearance');await settings.getByRole('combobox',{name:'Page zoom'}).selectOption('2');await settings.close();
  const cdp=await context.newCDPSession(page);const entries=[];
  for(const [width,height] of [[1440,900],[390,844],[320,740]]){
   await page.setViewportSize({width,height});await page.evaluate(async()=>{scrollTo(0,0);await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
   const metrics=await cdp.send('Page.getLayoutMetrics');const size=metrics.contentSize;
   for(const mode of ['viewport','full']){const q={format:'png',fromSurface:true,captureBeyondViewport:mode==='full'};if(mode==='full')q.clip={x:0,y:0,width:size.width,height:size.height,scale:1};const shot=await cdp.send('Page.captureScreenshot',q);await fs.writeFile(ev+'/screens/matched-native-page200-'+cfg.label+'-'+width+'-'+mode+'.png',Buffer.from(shot.data,'base64'));}
   entries.push({physical:{width,height},metrics,observed:await page.evaluate(()=>({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,root:getComputedStyle(document.documentElement).fontSize,body:getComputedStyle(document.body).fontSize,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,online:navigator.onLine,text:document.querySelector('main').innerText}))});
  }
  await cdp.detach();const reset=await context.newPage();await reset.goto('chrome://settings/appearance');await reset.getByRole('combobox',{name:'Page zoom'}).selectOption('1');await reset.close();outputs.push({label:cfg.label,origin,profile:own+'/'+cfg.profile,source:root,entries});
 }finally{if(context)await context.close();server.kill('SIGTERM');const end=await exit;await fs.writeFile(ev+'/matched-native-'+cfg.label+'-runtime.json',JSON.stringify({pid:server.pid,args,log,exit:end},null,2));}
}
await fs.writeFile(ev+'/matched-native-page200.json',JSON.stringify(outputs,null,2));console.log(JSON.stringify(outputs.map(x=>({label:x.label,entries:x.entries.map(e=>({physical:e.physical,css:e.observed.width,overflow:e.observed.overflow,online:e.observed.online}))}))));
