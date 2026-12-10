export default async function(s){
 const p=s.candidatePage;s.page=p;await p.setViewportSize({width:1440,height:900});await p.goto(s.noteUrl);await p.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor();await p.bringToFront();
 const oldTitle=await p.title();await p.evaluate(()=>document.title='Kanso461Zoom');const cdp=await s.candidateContext.newCDPSession(p);await cdp.send('Emulation.clearDeviceMetricsOverride');await s.delay(350);
 const native=args=>{const r=s.spawnSync('xdotool',args,{env:{...process.env,DISPLAY:':461'},encoding:'utf8'});if(r.status!==0)throw Error(r.stderr||'Native command failed');return r.stdout.trim();};s.native461=native;
 const windows=native(['search','--onlyvisible','--name','Kanso461Zoom']).split('\n').filter(Boolean);if(windows.length!==1)throw Error('Expected one owned window');const win=windows[0];
 native(['windowraise',win,'windowfocus',win,'key','--clearmodifiers','ctrl+0']);await s.delay(300);const before=await p.evaluate(()=>({innerWidth,innerHeight,dpr:devicePixelRatio}));
 for(let i=0;i<5;i++)native(['key','--clearmodifiers','ctrl+plus']);await s.delay(700);
 const after=await p.evaluate(()=>({innerWidth,innerHeight,dpr:devicePixelRatio,overflow:document.documentElement.scrollWidth-innerWidth}));s.spawnSync('import',['-display',':461','-window','root',s.path.join(s.evidence,'27-real-chrome200-browser.png')]);await s.shot('27-real-chrome200-reading',p);
 await p.getByRole('textbox',{name:'筆記內容',exact:true}).click();await p.keyboard.press('Control+End');await s.shot('27-real-chrome200-writing',p);
 const render=await p.evaluate(s.auditInterface,{root:'body'}),axe=await new s.AxeBuilder({page:p}).analyze();await s.record('27-real-chrome200-audit.json',{render,axe});
 const insert=p.getByRole('button',{name:'插入',exact:true});await insert.focus();await p.keyboard.press('Enter');const menu=await p.getByRole('menu').innerText();await s.shot('27-real-chrome200-insert',p);await p.keyboard.press('Escape');
 const restoredFocus=await insert.evaluate(e=>e===document.activeElement);
 native(['windowfocus',win,'key','--clearmodifiers','ctrl+0']);await s.delay(300);const restored=await p.evaluate(()=>({innerWidth,innerHeight,dpr:devicePixelRatio}));await cdp.detach();await p.setViewportSize({width:1440,height:900});await p.evaluate(t=>document.title=t,oldTitle);
 const result={method:'Native Chrome Ctrl+0 and five Ctrl+plus on uniquely named X461 window after clearing emulation.',before,after,zoomRatio:after.dpr/before.dpr,restored,menu,restoredFocus,render:render.findings,axe:axe.violations.map(x=>({id:x.id,impact:x.impact}))};await s.record('27-real-chrome200.json',result);if(result.zoomRatio!==2||after.overflow||!restoredFocus)throw Error('Actual zoom/control check failed');
 s.authorBlocks=await p.locator('.bn-block-content').evaluateAll(es=>es.map(e=>({type:e.dataset.contentType,text:e.innerText})));s.authorTitle=await p.getByRole('textbox',{name:'筆記標題',exact:true}).inputValue();await s.record('27-author-complete-content.json',{id:s.noteId,title:s.authorTitle,blocks:s.authorBlocks});
 await s.fs.mkdir(s.path.join(s.evidence,'natives'),{recursive:true});s.authorExport=s.path.join(s.evidence,'natives/01-author-complete.zip');
 await p.getByRole('button',{name:'設定',exact:true}).filter({visible:true}).click();await p.getByRole('button',{name:'匯出工作空間',exact:true}).click();await s.delay(400);
 s.spawnSync('import',['-display',':461','-window','root',s.path.join(s.evidence,'27-author-export-picker.png')]);const nativeFocus=native(['getwindowfocus','getwindowname']);await s.record('27-author-export-start.json',{destination:s.authorExport,nativeFocus});
 return{zoom:result,authorExport:s.authorExport,nativeFocus};
}