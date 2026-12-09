
C.pw=await import('/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs');
C.chromium='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
C.input=path.join(C.root,'evidence/v08/atlas-cold-401/native/original-complete-input.atlas');
C.origin={baseline:'http://127.0.0.1:27560',main:'http://127.0.0.1:27562'};
C.launcher=path.join(C.root,'.artifacts/actual-refinement-396/after/review-tools/launch-atlas.py');
C.originalDist=path.join(C.root,'.artifacts/actual-refinement-396/after/atlas-dist');
C.outputDist=path.join(C.runtime,'atlas-dist');
C.env={...process.env,DISPLAY:':404'};
C.spawn('xvfb','Xvfb',[':404','-screen','0','1600x1200x24','-nolisten','tcp']);
C.launchServer=async(name,port,dist)=>{
 const state=path.join(C.runtime,'runtime-'+name);
 const prior={stateExists:fs.existsSync(state)};
 const server=C.spawn('atlas-'+name,'/home/nvidia/ping/markword/.venv/bin/python',[C.launcher,'--dist',dist,'--state',state,'--backend-root',C.base,'--port',String(port)],{env:{NODE_BINARY:C.node}});
 for(let i=0;i<80;i++){try{if((await fetch('http://127.0.0.1:'+port)).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 C.save('raw/'+name+'-launch.json',{prior,server,state,port});
 return state;
};
C.baselineState=await C.launchServer('baseline',27560,C.originalDist);
C.mainState=await C.launchServer('main',27562,C.outputDist);
C.mainProfile=path.join(C.runtime,'profile-main');
C.contexts.main=await C.pw.chromium.launchPersistentContext(C.mainProfile,{executablePath:C.chromium,headless:false,viewport:{width:1440,height:900},acceptDownloads:true,env:C.env,args:['--no-sandbox','--disable-dev-shm-usage','--window-size=1440,1000']});
C.pages.baseline=C.contexts.main.pages()[0]||await C.contexts.main.newPage();
C.pages.main=await C.contexts.main.newPage();
C.events=[];
C.login=async(page,origin,state,name)=>{
 page.setDefaultTimeout(8000);
 page.on('pageerror',e=>{C.events.push({origin,type:'pageerror',message:String(e)});C.save('raw/browser-events.json',C.events)});
 await page.goto(origin,{waitUntil:'networkidle'});
 await page.getByLabel('帳號',{exact:false}).fill(name);
 await page.getByLabel('密碼',{exact:false}).fill(JSON.parse(fs.readFileSync(path.join(state,'access-private.json'),'utf8')).accessCode);
 await page.getByRole('button',{name:'登入',exact:true}).click();
 await page.getByText('開始訓練',{exact:true}).waitFor();
};
await C.login(C.pages.baseline,C.origin.baseline,C.baselineState,'atlas404-baseline');
await C.login(C.pages.main,C.origin.main,C.mainState,'atlas404-main');
C.page=C.pages.main;
return {baseline:await C.capture('01-baseline-empty-1440',C.pages.baseline),main:await C.capture('02-candidate-empty-1440',C.pages.main)};
