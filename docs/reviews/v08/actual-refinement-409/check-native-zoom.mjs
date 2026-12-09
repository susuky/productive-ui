export async function run() {
 const portable=path.join(root,'docs/reviews/v08/actual-refinement-408/portable-inputs');
 fs.mkdirSync(portable,{recursive:true});
 const copies=[];
 for(const name of ['build.mjs','build.config.mts','launch-atlas.py']) {
  const source=path.join(root,'docs/reviews/v08/release-checks/completed-reviews-386/materials/atlas',name);
  fs.copyFileSync(source,path.join(portable,name));copies.push({name,bytes:fs.statSync(source).size});
 }
 save('20-close-emulated-browser.json',await closeBrowser(after));
 const profile=path.join(A,'profiles','native200');
 fs.mkdirSync(profile,{recursive:true});
 const context=await chromium.launchPersistentContext(profile,{
  headless:false,viewport:null,acceptDownloads:true,
  executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  env:{...process.env,DISPLAY:':409'},
  args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-features=Translate,TranslateUI']
 });
 const page=context.pages()[0]||await context.newPage();
 globalThis.after={label:'native200',profile,context,page,pids:ownChromePids(profile)};
 event('browser-launched',{label:after.label,profile,viewport:null,pids:after.pids,reasonForTranslateFlag:'Observed Chrome translation offer over the product in earlier native menu capture; source screenshots retained.'});
 await page.goto('http://127.0.0.1:27684/?note=a4675cf3-ffec-4acd-9d77-2d460e939a52');
 await page.getByRole('textbox',{name:'筆記內容',exact:true}).filter({hasText:'收件端 B 接續（403）'}).waitFor();
 const cdp=await context.newCDPSession(page);
 const {windowId}=await cdp.send('Browser.getWindowForTarget');
 await cdp.send('Browser.setWindowBounds',{windowId,bounds:{width:640,height:1100,windowState:'normal'}});
 await page.bringToFront();
 xkey('ctrl+0');
 await sleep(300);
 const initial=await page.evaluate(()=>({innerWidth,innerHeight,dpr:devicePixelRatio,outerWidth,outerHeight}));
 for(let i=0;i<5;i++)xkey('ctrl+plus');
 await sleep(400);
 const records=[];
 for(const physical of [640,780]) {
  await cdp.send('Browser.setWindowBounds',{windowId,bounds:{width:physical,height:1100,windowState:'normal'}});
  await page.getByRole('textbox',{name:'筆記內容',exact:true}).click();
  const record={physical,metrics:await page.evaluate(()=>({innerWidth,innerHeight,dpr:devicePixelRatio,outerWidth,outerHeight,documentWidth:document.documentElement.scrollWidth})),
   toolbar:await page.locator('.kind-document .block-formatting').evaluateAll(xs=>xs.filter(x=>x.getBoundingClientRect().height>0).map(x=>({rect:x.getBoundingClientRect().toJSON(),controls:[...x.querySelectorAll(':scope > button,.paragraph-style-control > select,.formatting-more-trigger')].filter(b=>b.getBoundingClientRect().height>0).map(b=>({name:b.getAttribute('aria-label'),rect:b.getBoundingClientRect().toJSON()}))})))};
  const output=path.join(E,'screens','12-native200-'+record.metrics.innerWidth+'-window.jpg');
  sh('python3',['-c','from PIL import ImageGrab; ImageGrab.grab(xdisplay=":409").save('+JSON.stringify(output)+', quality=86)']);
  await page.getByRole('combobox',{name:'段落樣式',exact:true}).click();
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'更多格式',exact:true}).click();
  record.menu=await page.locator('.formatting-extra').evaluateAll(xs=>xs.filter(x=>x.getBoundingClientRect().height>0).map(x=>({rect:x.getBoundingClientRect().toJSON(),scrollHeight:x.scrollHeight,clientHeight:x.clientHeight})));
  await snap(page,'13-native200-'+record.metrics.innerWidth+'-format-menu');
  await page.keyboard.press('Escape');
  record.menuClosed=!(await page.getByRole('button',{name:'斜體',exact:true}).isVisible());
  record.fullTextEqual=(await page.getByRole('textbox',{name:'筆記內容',exact:true}).innerText())===original409EditorText;
  records.push(record);
  save('21-native200.json',{initial,records});
 }
 return {copies,initial,records};
}
