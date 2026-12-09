export async function coldReturn({page,context,afterServer,own,ev,fs,path,pw,shot,event}) {
  const url=page.url();
  const beforeText=await page.getByRole('textbox',{name:'筆記內容',exact:true}).innerText();
  const handle=process._getActiveHandles().find(h=>h.constructor.name==='ChildProcess'&&h.spawnargs?.some(a=>a==='--user-data-dir='+path.join(own,'profile-before')));
  if(!handle)throw new Error('Owned persistent browser process handle not found');
  const browserExit=new Promise(resolve=>handle.once('exit',(code,signal)=>resolve({pid:handle.pid,code,signal})));
  await context.close();
  const browserOutcome=await browserExit;
  event('browser-exit',{name:'before-cold-browser',...browserOutcome});
  afterServer.kill('SIGTERM');
  const serverOutcome=await afterServer.exited;
  const probe=async()=>{try{const r=await fetch('http://127.0.0.1:27500/',{signal:AbortSignal.timeout(2000)});return {at:new Date().toISOString(),available:true,status:r.status};}catch(e){return {at:new Date().toISOString(),available:false,error:e.cause?.code||e.message};}};
  const unavailableBeforeBrowser=await probe();
  if(unavailableBeforeBrowser.available)throw new Error('Origin still available after owned server exit');
  const next=await pw.chromium.launchPersistentContext(path.join(own,'profile-before'),{
    executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
    headless:false,viewport:null,acceptDownloads:true,
    env:{...process.env,DISPLAY:':400'},
    args:['--no-sandbox','--disable-dev-shm-usage','--window-size=780,885','--no-first-run','--no-default-browser-check']
  });
  globalThis.context=next;globalThis.contexts.cold=next;
  globalThis.page=next.pages()[0]||await next.newPage();
  const blankPages=next.pages().map(p=>p.url());
  const unavailableBeforeFirstNavigation=await probe();
  const firstNavigationAt=new Date().toISOString();
  await globalThis.page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
  await globalThis.page.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor({timeout:30000});
  const resumedText=await globalThis.page.getByRole('textbox',{name:'筆記內容',exact:true}).innerText();
  await shot('whole-browser-server-cold-resume',globalThis.page);
  const editor=globalThis.page.getByRole('textbox',{name:'筆記內容',exact:true});
  await editor.press('Control+End');await editor.press('Enter');
  const addition='隔天離線續記：入口試走改由阿澄先推空車，Mei 留在轉角觀察；若雨具桌擋住視線，就先撤下一張，保留居民能互相看見的動線。';
  await globalThis.page.keyboard.insertText(addition);
  await globalThis.page.getByRole('textbox',{name:'筆記標題',exact:true}).press('Tab');
  await shot('whole-cold-offline-substantial-continuation',globalThis.page);
  const offlineText=await editor.innerText();
  const result={at:new Date().toISOString(),url,browserOutcome,serverOutcome,unavailableBeforeBrowser,blankPages,unavailableBeforeFirstNavigation,firstNavigationAt,beforeText,resumedText,fullTextUnchanged:beforeText===resumedText,addition,offlineText,additionPresent:offlineText.includes(addition)};
  fs.writeFileSync(path.join(ev,'whole-cold-return.json'),JSON.stringify(result,null,2));
  return {...result,beforeText:undefined,resumedText:undefined,offlineText:undefined};
}
