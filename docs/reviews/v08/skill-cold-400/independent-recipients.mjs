export async function closeWorkspace({context,server,profile,data,label,fs,path,ev,event}) {
  const handle=process._getActiveHandles().find(h=>h.constructor.name==='ChildProcess'&&h.spawnargs?.some(a=>a==='--user-data-dir='+profile));
  if(!handle)throw new Error('Owned browser process missing: '+label);
  const exited=new Promise(resolve=>handle.once('exit',(code,signal)=>resolve({pid:handle.pid,code,signal})));
  await context.close();
  const browser=await exited;
  event('browser-exit',{name:label,...browser});
  server.kill('SIGTERM');const serverOutcome=await server.exited;
  const result={at:new Date().toISOString(),label,profile,data,browser,server:serverOutcome};
  fs.writeFileSync(path.join(ev,label+'-closed.json'),JSON.stringify(result,null,2));
  if(browser.code===0&&serverOutcome.code===0){
    fs.rmSync(profile,{recursive:true,force:true});
    fs.rmSync(data,{recursive:true,force:true});
    result.cleanup={profileRemoved:!fs.existsSync(profile),dataRemoved:!fs.existsSync(data)};
    fs.writeFileSync(path.join(ev,label+'-closed.json'),JSON.stringify(result,null,2));
  }
  return result;
}
export async function startRecipient({id,port,root,own,ev,fs,path,spawn,pw,shot}) {
  const profile=path.join(own,'profile-'+id),data=path.join(own,'data-'+id);
  if(fs.existsSync(profile)||fs.existsSync(data))throw new Error('Recipient is not new: '+id);
  const server=spawn('server-'+id,process.execPath,[path.join(root,'.artifacts/actual-refinement-392/frozen/tools/review-runtime.mjs'),'.',String(port)],{
    cwd:root,env:{...process.env,KANSO_REVIEW_ROOT:own,DATA_DIR:data}
  });
  globalThis.afterServer=server;globalThis.activeProfile=profile;globalThis.activeData=data;
  let online=false;for(let i=0;i<50&&!online;i++){try{online=(await fetch('http://127.0.0.1:'+port+'/')).ok;}catch{}if(!online)await new Promise(r=>setTimeout(r,200));}
  if(!online)throw new Error('Recipient server not online');
  const context=await pw.chromium.launchPersistentContext(profile,{
    executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:false,
    viewport:{width:1440,height:900},acceptDownloads:true,env:{...process.env,DISPLAY:':400'},
    args:['--no-sandbox','--disable-dev-shm-usage','--window-size=1440,1000','--no-first-run','--no-default-browser-check']
  });
  context.setDefaultTimeout(12000);globalThis.context=context;globalThis.contexts[id]=context;
  const page=context.pages()[0]||await context.newPage();globalThis.page=page;
  await page.goto('http://127.0.0.1:'+port+'/',{waitUntil:'networkidle'});
  await page.getByRole('button',{name:'所有筆記',exact:true}).click();
  await page.waitForFunction(()=>!!document.querySelector('.workspace')&&!document.body.innerText.includes('載入中'));
  await shot(id+'-empty',page);
  const result={at:new Date().toISOString(),id,port,profile,data,newProfile:true,newData:true,emptyText:await page.locator('body').innerText(),url:page.url()};
  fs.writeFileSync(path.join(ev,id+'-empty.json'),JSON.stringify(result,null,2));
  return result;
}
export async function importNative({page,input,fs,path,ev,name,shot}) {
  await page.getByRole('button',{name:'設定',exact:true}).click();
  const settings=page.getByRole('dialog',{name:'設定',exact:true});
  const chooser=page.waitForEvent('filechooser');
  await settings.getByRole('button',{name:'匯入檔案',exact:true}).click();
  await (await chooser).setFiles(input);
  await page.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor({timeout:60000});
  await page.waitForFunction(()=>!document.body.innerText.includes('正在匯入'),null,{timeout:60000});
  if(await settings.isVisible())await settings.getByRole('button',{name:'關閉',exact:true}).click();
  await shot(name+'-imported',page);
  const result={at:new Date().toISOString(),input,inputBytes:fs.statSync(input).size,url:page.url(),text:await page.locator('body').innerText()};
  fs.writeFileSync(path.join(ev,name+'-imported.json'),JSON.stringify(result,null,2));
  return {...result,text:result.text.slice(0,500)};
}
export async function writeNote({page,context,title,prose,fs,path,ev,name,shot}) {
  await page.getByRole('button',{name:'新增筆記',exact:true}).click();
  await page.getByRole('textbox',{name:'筆記標題',exact:true}).fill(title);
  await page.getByRole('textbox',{name:'筆記標題',exact:true}).press('Tab');
  const editor=page.getByRole('textbox',{name:'筆記內容',exact:true});
  const origin=new URL(page.url()).origin;
  await context.grantPermissions(['clipboard-read','clipboard-write'],{origin});
  await page.bringToFront();await editor.click();
  await page.evaluate(text=>navigator.clipboard.writeText(text),prose);
  await editor.press('Control+V');
  await page.waitForFunction(end=>document.querySelector('[role="textbox"][aria-label="筆記內容"]')?.textContent.includes(end),prose.slice(-40));
  await page.getByRole('textbox',{name:'筆記標題',exact:true}).press('Tab');
  const result={at:new Date().toISOString(),title,prose,url:page.url(),actual:await editor.innerText()};
  fs.writeFileSync(path.join(ev,name+'-work.json'),JSON.stringify(result,null,2));
  await shot(name+'-work',page);
  return {...result,prose:undefined,actual:undefined,characters:prose.length};
}
