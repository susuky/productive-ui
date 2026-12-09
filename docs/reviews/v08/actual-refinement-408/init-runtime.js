
C.pw=await import('/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs');
C.chromium='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
C.input=path.join(C.root,'evidence/v08/atlas-cold-401/native/original-complete-input.atlas');
C.origin={baseline:'http://127.0.0.1:'+C.portBase,main:'http://127.0.0.1:'+(C.portBase+2)};
C.launcher=path.join(C.root,'.artifacts/actual-refinement-396/after/review-tools/launch-atlas.py');
C.originalDist=path.join(C.root,'.artifacts/actual-refinement-404/atlas-dist');
C.outputDist=path.join(C.runtime,'atlas-dist');
C.env={...process.env,DISPLAY:C.display};
C.spawn('xvfb','Xvfb',[C.display,'-screen','0','1600x1200x24','-nolisten','tcp']);
C.launchServer=async(name,port,dist)=>{
 const state=path.join(C.runtime,'runtime-'+name),prior={stateExists:fs.existsSync(state)};
 const server=C.spawn('atlas-'+name,'/home/nvidia/ping/markword/.venv/bin/python',[C.launcher,'--dist',dist,'--state',state,'--backend-root',C.base,'--port',String(port)],{env:{NODE_BINARY:C.node}});
 for(let i=0;i<80;i++){try{if((await fetch('http://127.0.0.1:'+port)).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 C.save('raw/'+name+'-launch.json',{prior,server,state,port});
 return state;
};
C.events=[];
C.login=async(page,origin,state,name)=>{
 page.setDefaultTimeout(9000);
 page.on('pageerror',e=>{C.events.push({origin,type:'pageerror',message:String(e)});C.save('raw/browser-events.json',C.events)});
 await page.goto(origin,{waitUntil:'networkidle'});
 await page.getByLabel('帳號',{exact:false}).fill(name);
 await page.getByLabel('密碼',{exact:false}).fill(JSON.parse(fs.readFileSync(path.join(state,'access-private.json'),'utf8')).accessCode);
 await page.getByRole('button',{name:'登入',exact:true}).click();
 await page.getByText('開始訓練',{exact:true}).waitFor();
};
for(const name of ['baseline','main']){
 const port=C.portBase+(name==='main'?2:0);
 C[name+'State']=await C.launchServer(name,port,name==='main'?C.outputDist:C.originalDist);
 const profile=path.join(C.runtime,'profile-'+name);
 C[name+'Profile']=profile;
 C.contexts[name]=await C.pw.chromium.launchPersistentContext(profile,{executablePath:C.chromium,headless:false,viewport:{width:1440,height:900},acceptDownloads:true,env:C.env,args:['--no-sandbox','--disable-dev-shm-usage','--window-size=1440,1000']});
 C.pages[name]=C.contexts[name].pages()[0]||await C.contexts[name].newPage();
 await C.login(C.pages[name],C.origin[name],C[name+'State'],'atlas408-'+name);
}
C.page=C.pages.main;
C.programId='e6e487c6-9028-41a3-b911-83a2ace168a7';
C.planId='eeddc40d-d6ca-43f4-bf05-dfcfa9caf623';
C.imageSessionId='41abc778-e5ba-4f71-84cd-d5a8179560fd';
C.imageName='cedar-six-session-plan-reference.png';
return {separatePersistentContexts:true,origin:C.origin,display:C.display};
