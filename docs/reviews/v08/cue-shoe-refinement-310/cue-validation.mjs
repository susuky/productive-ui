export async function captureCueMatrix(g,prefix,{modes=['normal','font200','root-spacing200']}={}){
 const results=[];
 for(const [width,height] of [[1440,1000],[390,844],[320,568]]){
  for(const mode of modes){
   await g.page.setViewportSize({width,height});await g.page.reload();await g.page.waitForSelector('.cue');await g.page.evaluate(()=>scrollTo(0,0));
   const scale=async()=>{
    if(mode==='normal')return null;
    const initial=await g.page.evaluate(g.textTools.enlargeText,{factor:2,includeRoot:mode==='root-spacing200'});
    if(mode==='root-spacing200')await g.page.evaluate(()=>{const spacing=new CSSStyleSheet();spacing.replaceSync('body * {line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important} p {margin-block-end:2em!important}');document.adoptedStyleSheets=[...document.adoptedStyleSheets,spacing]});
    const observed=await g.page.evaluate(g.textTools.observeEnlargedText,'after-spacing');
    const spacing=await g.page.evaluate(()=>[...document.querySelectorAll('h2,h3,p,button,input,textarea,select,summary')].map(e=>{const c=getComputedStyle(e);return {tag:e.tagName,id:e.id,font:c.fontSize,lineHeight:c.lineHeight,letterSpacing:c.letterSpacing,wordSpacing:c.wordSpacing,marginBottom:c.marginBottom}}));return {initial,observed,spacing};
   };
   const fonts=await scale(),label=prefix+'-'+width+'-'+mode;
   g.save(label+'-font-records',fonts);await g.snap(label);
   let geometry;try{geometry=await g.page.evaluate(g.measure.measureWorkspace,{workspace:'.cue-list',records:'.cue',text:'.cue h3'})}catch(error){geometry={firstViewportError:String(error)};await g.page.locator('.cue-list').scrollIntoViewIfNeeded();geometry.reached=await g.page.evaluate(g.measure.measureWorkspace,{workspace:'.cue-list',records:'.cue',text:'.cue h3'});await g.snap(label+'-reached');}
   const document=await g.page.evaluate(()=>({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,root:getComputedStyle(document.documentElement).fontSize,body:getComputedStyle(document.body).fontSize,lead:[...document.querySelectorAll('.meta span')].map(e=>e.textContent),editButtons:[...document.querySelectorAll('[data-edit-task]')].map(e=>({text:e.innerText,aria:e.getAttribute('aria-label'),width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}))}));
   results.push({label,geometry,document});
   await g.page.reload();await g.page.waitForSelector('.cue');
   await g.page.locator('[data-edit-task="t5"]').click();
   const editorFonts=await scale();g.save(label+'-editor-font-records',editorFonts);await g.snap(label+'-editor-first');
   await g.page.locator('[name="notes"]').focus();await g.page.keyboard.press('Control+End');
   await g.snap(label+'-editor-notes');
   const editor=await g.page.evaluate(()=>({values:[...document.querySelectorAll('#fields input,#fields select,#fields textarea')].map(e=>({name:e.name,value:e.value,checked:e.type==='checkbox'?e.checked:undefined})),scroll:{width:document.documentElement.scrollWidth,client:document.documentElement.clientWidth},body:(()=>{let e=document.querySelector('.editor-body'),r=e.getBoundingClientRect();return {y:r.y,height:r.height,scroll:e.scrollHeight,client:e.clientHeight}})(),focused:document.activeElement.name}));
   g.save(label+'-editor-readback',editor);
   await g.page.keyboard.press('Escape');
  }
 }
 g.save(prefix+'-matrix',results);
 return results.map(x=>({label:x.label,width:x.document.width,client:x.document.client,scroll:x.document.scroll,root:x.document.root,body:x.document.body,records:x.geometry.records}));
}
export async function nativeZoom(g,label){
 await g.page.setViewportSize({width:1440,height:1000});await g.page.reload();await g.page.waitForSelector('.cue');
 const before=await g.page.evaluate(()=>({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,font:getComputedStyle(document.body).fontSize}));
 await g.pcdp.send('Emulation.clearDeviceMetricsOverride');
 const opts={env:{...process.env,DISPLAY:g.display}};
 const ids=g.execFileSync('xdotool',['search','--onlyvisible','--pid',String(g.chrome.pid)],opts).toString().trim().split(/\s+/);
 const window=ids[0];if(!window)throw Error('Chrome native window missing');
 g.execFileSync('xdotool',['windowfocus','--sync',window],opts);
 g.execFileSync('xdotool',['key','--clearmodifiers','Escape','ctrl+0','ctrl+plus','ctrl+plus','ctrl+plus','ctrl+plus','ctrl+plus'],opts);
 await g.wait(async()=>await g.page.evaluate(()=>devicePixelRatio===2));
 const after=await g.page.evaluate(()=>({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,font:getComputedStyle(document.body).fontSize}));
 await g.snap(label);
 g.execFileSync('xdotool',['key','--clearmodifiers','alt+f'],opts);
 const rawPath=g.path.join(g.evidence,label+'-chrome-menu.png');
 g.execFileSync('python3',['-c','from PIL import ImageGrab; import sys; ImageGrab.grab(xdisplay=sys.argv[1]).save(sys.argv[2])',g.display,rawPath]);
 g.execFileSync('xdotool',['key','--clearmodifiers','Escape','ctrl+0'],opts);
 await g.page.setViewportSize({width:1440,height:1000});await g.page.reload();
 g.save(label+'-metrics',{before,after,window,rawPath});
 return {before,after,rawPath};
}
