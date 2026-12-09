
R.captureNative200=async(b,phase,url)=>{
 const p=b.page,env={...process.env,DISPLAY:':384'};
 await p.evaluate(R.textTools.restoreText);if(await p.getByRole('dialog',{name:'Workout notes',exact:true}).count())await p.getByRole('dialog',{name:'Workout notes',exact:true}).getByRole('button',{name:'Close',exact:true}).click();
 await p.goto(url);await p.getByRole('button',{name:'Workout notes',exact:true}).waitFor();
 const c=await b.context.newCDPSession(p);await c.send('Emulation.clearDeviceMetricsOverride');
 const win=await c.send('Browser.getWindowForTarget');
 const windows=await R.execFile('xdotool',['search','--onlyvisible','--pid',String(b.pid)],{env}),nativeWin=windows.stdout.trim().split('\n')[0];
 await R.execFile('xdotool',['windowfocus','--sync',nativeWin,'key','--clearmodifiers','ctrl+0','ctrl+plus','ctrl+plus','ctrl+plus','ctrl+plus','ctrl+plus'],{env});
 const cases=[];
 for(const width of [2880,780,640]){
  await p.setViewportSize({width,height:1000});
  await c.send('Browser.setWindowBounds',{windowId:win.windowId,bounds:{width,height:1000}});await R.pause(300);
  const viewport=await p.evaluate(()=>({innerWidth,innerHeight,outerWidth,outerHeight,dpr:devicePixelRatio,visualScale:visualViewport.scale,cssZoom:getComputedStyle(document.documentElement).zoom}));
  const read=await R.measureLayout(p);await p.screenshot({path:R.path.join(R.ev,'screens',phase+'-native200-'+viewport.innerWidth+'-read.png'),fullPage:true});
  await p.getByRole('button',{name:'Workout notes',exact:true}).click();const note=p.locator('.session-edit-form textarea[name=note]');const before=await note.inputValue();
  const edit=await R.measureLayout(p);const noteMetrics=await note.evaluate(el=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();return {font:s.fontSize,lineHeight:s.lineHeight,width:r.width,height:r.height,cssZoom:s.zoom,length:el.value.length}});
  let typing=null;
  if(width===640){await note.focus();await p.keyboard.press('Control+End');await p.keyboard.type(R.addition,{delay:35});const typed=await note.inputValue();await p.keyboard.press('Control+z');const undone=await note.inputValue();await p.keyboard.press('Control+Shift+z');const redone=await note.inputValue();let undoCount=0;while(await note.inputValue()!==before&&undoCount<60){await p.keyboard.press('Control+z');undoCount++}typing={before,typed,undone,redone,undoWholeSentence:undone===before,redoExact:redone===typed,restored:await note.inputValue()===before,undoCount};}
  await p.screenshot({path:R.path.join(R.ev,'screens',phase+'-native200-'+viewport.innerWidth+'-edit.png'),fullPage:true});
  cases.push({viewport,read,edit,noteMetrics,typing});
  await p.getByRole('dialog',{name:'Workout notes',exact:true}).getByRole('button',{name:'Close',exact:true}).click();
 }
 await R.execFile('python3',['-c',"from PIL import ImageGrab\nImageGrab.grab(xdisplay=':384').save("+JSON.stringify(R.path.join(R.ev,'screens',phase+'-native200-desktop.png'))+")"]);
 await R.execFile('xdotool',['windowfocus','--sync',nativeWin,'key','--clearmodifiers','ctrl+0'],{env});
 await c.send('Browser.setWindowBounds',{windowId:win.windowId,bounds:{width:1440,height:1000}});await c.detach();await p.setViewportSize({width:1440,height:900});
 await R.json(phase+'-native200',cases);return cases.map(v=>({viewport:v.viewport,noteMetrics:v.noteMetrics,typing:v.typing?{undoWholeSentence:v.typing.undoWholeSentence,redoExact:v.typing.redoExact,restored:v.typing.restored,undoCount:v.typing.undoCount}:null}));
};
return {ready:true};
