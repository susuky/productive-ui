const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
const {launch,product,sizes}=require(path.join(root,'judging/browser.cjs'));
const input=fs.readFileSync(path.join(root,'judging/graph-review.dot'),'utf8');
const expected=JSON.parse(fs.readFileSync(path.join(root,'judging/expected.json'),'utf8')).graph;
const nextNote='Draft, "北場"\n已核，保留原圖';
const original=fs.readFileSync(path.join(root,'original/product/index.html'),'utf8').match(/<pre id="editor">([\s\S]*?)<\/pre>/)[1];
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const aliases=['Y30','Y35','Y13','Y08'];
const ui={
 Y30:{menu:'#more',orig:'#original',load:'#open',dot:'#toggle-btn',diagram:'#diagram',split:'#split',id:'#node-id',zoom:'#zoom-in',output:'#more'},
 Y35:{menu:'#menu',orig:'[data-source="original"]',load:'#file-open',dot:'[data-view="dot"]',diagram:'[data-view="diagram"]',split:'[data-view="split"]',id:'#identity-id',zoom:'#zoom-in'},
 Y13:{menu:'#open',orig:'#original',load:'#file',dot:'#toggle-btn',diagram:'#diagram-mode',split:'#toggle-btn',id:'#identity',zoom:'#in',output:'#more'},
 Y08:{menu:'#open',orig:'#original',load:'#choose',dot:'[data-mode="dot"]',diagram:'[data-mode="diagram"]',split:'[data-mode="split"]',id:'#identity',zoom:'#plus',output:'#export'},
 baseline:{}
};
function dump(file,data){fs.writeFileSync(file,JSON.stringify(data,null,2))}
const json=f=>JSON.parse(fs.readFileSync(f,'utf8'));
async function run(browser,a,z,dir){
 const [w,h]=z,mobile=w!==1440,base=a==='baseline',c=ui[a],folder=path.join(root,base?'original/product':a);
 const out=path.join(__dirname,dir,a,z.join('x'));
 fs.mkdirSync(out,{recursive:true});
 const file=n=>path.join(out,n);
 let e,p,stage='',contextName;
 const log={alias:a,configured:z,started:new Date().toISOString(),observations:{},actions:[],browserErrors:[],network:[],contexts:[],firstFailures:[],recovery:[],actualDownloads:[]},obs=log.observations;
 const save=()=>dump(file('run.json'),log);
 const event=(k,v)=>{log.actions.push([contextName,k,v]);};
 const read=async()=>p.evaluate(()=>{
  let ed=document.querySelector('#editor').env?.editor || window.GraphvizOnline.editor;
  return {text:ed.getValue(),pos:ed.getCursorPosition(),range:ed.getSelectedText(),handler:ed.getOption('keyboardHandler')??null,focus:document.activeElement.className,scroll:ed.session.getScrollTop()};
 });
 const rect=async target=>await loc(target).boundingBox();
 const loc=target=>typeof target==='string'?p.locator(target):target;
 const shown=async target=>await loc(target).isVisible();
 const act=async target=>{event(mobile?'tap':'click',String(target));await e.act(loc(target));};
 const key=async k=>{event('key',k);await p.keyboard.press(k)};
 const ins=async val=>{event('insertText',val);await p.keyboard.insertText(val)};
 const select=async(sel,val)=>{event('select',[sel,val]);await loc(sel).selectOption(val)};
 const shot=async n=>{await p.screenshot({path:file(n+'.png')});return n+'.png'};
 const node=id=>p.locator('#review g.node').filter({has:p.locator('title',{hasText:new RegExp('^'+id+'$')})});
 const target=async id=>{await node(id).waitFor();await act(node(id));await sleep(85)};
 const fail=async(label,error)=>{let name='failure-'+(log.firstFailures.length+1);
   log.firstFailures.push({label,stage,context:contextName,error:String(error.stack||error),screen:await shot(name).catch(()=>null)});save();console.log(a,w,'ISSUE',label,String(error).slice(0,125))};
 const safe=async(label,fn)=>{stage=label;try{await fn()}catch(err){await fail(label,err)}save()};
 async function open(name,entry,ref=folder,old=null){
   contextName=name;e=await product(browser,ref,z,log.browserErrors,old,entry);p=e.page;p.setDefaultTimeout(3500);
   const rec={name,url:p.url(),viewport:await e.viewport()};log.contexts.push(rec);
   p.on('requestfailed',req=>log.network.push({name,url:req.url(),failure:req.failure()}));
   p.on('console',m=>{if(m.type()==='error')log.browserErrors.push([name,m.text().slice(0,300)])});
   await p.locator('#review g.node').first().waitFor({state:'attached',timeout:10000});await sleep(240);
   rec.editor=await read();
 }
 const menu=async()=>{if(a==='Y13'&&!await shown(c.menu))await act('#more');await act(c.menu)};
 const orig=async()=>{await menu();await act(c.orig);await node('a0').waitFor({state:'attached'});await sleep(120)};
 async function dot(){
   if(!base && (a!=='Y13'||await loc(c.dot).getAttribute('aria-pressed')!=='true'))await act(c.dot);
   await loc('#editor').waitFor();await sleep(120);await act('#editor');await sleep(140);
 }
 async function diagram(){
   if(!base){
     if(a!=='Y13'||mobile)await act(mobile?c.diagram:c.split);
     else if(await loc(c.dot).getAttribute('aria-pressed')!=='true')await act(c.dot);
   }
   await sleep(240);
 }
 const val=async sel=>await loc(sel).inputValue();
 const info=async()=>({editor:await read(),engine:await val('#engine select'),format:await val('#format select'),graph:await p.locator('#review g.node title').allTextContents(),edges:await p.locator('#review g.edge title').allTextContents(),viewport:await e.viewport()});
 const details=async()=>({...await info(),...await p.evaluate(id=>{
   const at=s=>document.querySelector(s);
   const adjacent=sel=>[...at(sel).querySelectorAll('button')].map(x=>({label:x.innerText,title:x.title,aria:x.getAttribute('aria-label'),box:[x.getBoundingClientRect().width,x.getBoundingClientRect().height]}));
   return {selected:at(id)?.innerText,note:at('#note')?.value,noteScroll:at('#note')?.scrollTop,inspector:[at('#incoming')?.innerText,at('#outgoing')?.innerText],incoming:adjacent('#incoming'),outgoing:adjacent('#outgoing')};
 },c.id)});
 const change=async(text)=>{await key('Control+a');await ins(text);await sleep(530)};
 const waitElm=async(sel)=>await loc(sel).first().waitFor({state:'visible'});
 async function find(text,marker){
   await key('Control+f');await waitElm('.ace_search_field');await key('Control+a');await ins(text);await sleep(220);
   obs[marker]={query:await val('.ace_search_field:visible >> nth=0'),...await read()};await shot(marker);await key('Escape');await sleep(100);
 }
 async function focusAce(){await act('#editor');await sleep(80)}
 async function settings(){
   if(base)await key('Control+,');else await act('#settings');
   await waitElm('#ace_settingsmenu');
 }
 async function closeSettings(){
   const close=a==='Y08'?'#closeSettings':'.ace_closeButton';
   if(await shown(close))await act(close);else await key('Escape');
   await sleep(180);
 }
 async function binding(name,marker){
   await settings();obs[marker+'Menu']=await loc('#ace_settingsmenu').innerText();
   const button=loc('#ace_settingsmenu').getByText(name,{exact:true}).first();
   await act(button);await sleep(380);
   obs[marker]=await read();await shot(marker);
   await closeSettings();
 }
 async function classic(){
  obs.original=await info();await shot('01-original');
  await dot();await key('Control+End');await ins('\n// native trial');await sleep(520);obs.edit=await read();
  await key('Control+z');await sleep(360);obs.undo=await read();
  await key('Control+Shift+z');await sleep(360);obs.redo=await read();
  await key('Control+z');await sleep(360);obs.restored=await read();await shot('02-restored');
  await safe('G01-Search',()=>find('process #2','03-search'));
  await safe('G01-Emacs',async()=>{
   await focusAce();await binding('Emacs','04-emacs');
   await focusAce();await key('Control+e');obs.emacsEnd=await read();await key('Control+a');obs.emacsStart=await read();
   await binding('Ace','05-ace');obs.ace=await read();
  });
  await diagram();await shot('06-classic-end');
 }
 async function loadGraph(){
    await dot();await change(input);obs.entered=await read();await diagram();await node('east').waitFor();await sleep(280);
    obs.graph=await info();await shot('07-graph');
 }
 async function share(marker,legacy=false){
   if(!legacy&&!await shown('#share'))await act('#more');
   await act('#share');await waitElm('#shareurl');await sleep(320);
   let url=await val('#shareurl');
   const title=new URL(url);
   obs[marker]={url,compressed:title.searchParams.has('compressed'),engine:title.searchParams.get('engine'),keys:[...title.searchParams.keys()],hashPrefix:title.hash.slice(0,8)};
   if(await shown('#review-url'))obs[marker].reviewURL=await val('#review-url');
   await shot(marker);fs.writeFileSync(file(marker+'.txt'),url);
   if(!legacy)await act('dialog[open] [aria-label="Close"]');
   return url;
 }
 async function legacyFlow(){
   await open('original');await classic();await loadGraph();await select('#engine select','neato');await sleep(630);
   await safe('baseline-native-output',async()=>{
     for(let fmt of ['svg','png','json','xdot','plain','ps','svg']){
       await select('#format select',fmt);await sleep(420);
       let record={fmt,download:await loc('#download').getAttribute('download'),view:(await loc('#review').innerText()).slice(0,90)};
       (obs.baseFormats??=[]).push(record);
       if((fmt==='svg' || fmt==='png')&&!fs.existsSync(file('graph.'+fmt)))await useDownload('#download','graph.'+fmt);
     }
   });
   let url=await share('08-share',true);
   await e.context.close();await open('original-shared',url);obs.freshShare=await info();await shot('09-original-shared');
 }
 async function useDownload(control,name){
   let pending=p.waitForEvent('download',{timeout:5000}).catch(()=>null);
   await act(control);let d=await pending;if(!d)throw Error('No Download event for '+name);
   await d.saveAs(file(name));log.actualDownloads.push({context:contextName,name,suggested:d.suggestedFilename(),bytes:fs.statSync(file(name)).size});save();
 }
 async function showExports(){
    if(!await shown('#format select'))await act(c.output);
 }
 async function closeExports(){
    if(!mobile)return;
    if(a==='Y30'&&await shown('#files[open]'))await act('#files [aria-label="Close"]');
    if((a==='Y08'||a==='Y13')&&await shown('#format select'))await act(c.output);
 }
 async function setFmt(fmt){
    await showExports();if(await val('#format select')!==fmt)await select('#format select',fmt);
    await p.waitForFunction(fmt=>{let a=document.querySelector('#download');return a?.href&&a.download?.endsWith('.'+fmt)},fmt,{timeout:6000});
    await sleep(150);
 }
 async function native(fmt,name){
    await setFmt(fmt);await showExports();
    (obs.outputs??=[]).push({file:name,format:await val('#format select'),raw:await loc('#raw input').isChecked(),view:(await loc('#review').innerText()).slice(0,90)});
    await useDownload('#download',name);await closeExports();
 }
 async function raw(){
    await setFmt('svg');await showExports();await act('#raw input');await sleep(460);await closeExports();
    obs.raw=await p.evaluate(()=>({on:document.querySelector('#raw input').checked,content:[...document.querySelectorAll('#review, #text, #review-pane pre')].map(q=>q.innerText.slice(0,600))}));
    await shot('23-raw');await showExports();if(await loc('#raw input').isChecked())await act('#raw input');
    await closeExports();await sleep(370);await node('east').waitFor();
 }
 async function note(text){
    await act('#note');await key('Control+a');await ins(text);await sleep(110);
 }
 async function notes(){
   await target('east');obs.eastEmpty=await details();await shot('08-east');
   await note(expected.eastNote);obs.eastA=await details();
   await target('west');obs.westEmpty=await details();await note(expected.westNote);obs.westA=await details();await shot('09-west');
   await target('east');obs.eastB=await details();await shot('10-east');
   await target('west');obs.westB=await details();await target('east');obs.eastC=await details();
 }
 async function redraw(){
   const old=await node('east').elementHandle();
   await dot();await key('Control+End');await ins('// inspect\n');await sleep(720);obs.changed=await read();
   await diagram();await node('east').waitFor();obs.afterRedraw=await details();obs.replaced=await old.evaluate(el=>!el.isConnected);
   await shot('11-redrawn');await dot();await key('Control+z');await sleep(620);obs.undone=await read();
   await key('Control+Home');await key('ArrowDown');await key('End');obs.beforeSwitch=await read();
   await diagram();await node('east').waitFor();obs.afterSwitch=await details();
   await target('east');obs.afterSelect=await details();await shot('12-redraw-undo');
 }
 async function drag(x,y,dx,dy){
    event(mobile?'touchDrag':'mouseDrag',[x,y,dx,dy]);
    if(mobile){
      const cd=await e.context.newCDPSession(p);
      const move=async (type,px,py)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:px,y:py,id:1,radiusX:2,radiusY:2}]});
      await move('touchStart',x,y);for(let i=1;i<=7;i++){await move('touchMove',x+dx*i/7,y+dy*i/7);await sleep(17)}
      await move('touchEnd');await cd.detach();
    }else{
      await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:8});await p.mouse.up();
    }
    await sleep(180);
 }
 const box=id=>rect(node(id));
 async function neato(){
   obs.beforeEngine=await details();await select('#engine select','neato');await sleep(550);await node('east').waitFor();obs.afterEngine=await details();await shot('13-neato');
   const box0=await box('east');await act(c.zoom);await sleep(250);const box1=await box('east');
   const canvas=await rect(p.locator('#review svg:has(g.node)').first());
   const from=[Math.round(canvas.x+canvas.width*.24),Math.round(canvas.y+canvas.height*.23)];
   obs.motion={box0,box1,canvas,from};await shot('14-zoom');
   await drag(...from,31,21);obs.motion.box2=await box('east');obs.afterPan=await details();await shot('15-pan');
   if(a==='Y13'&&!mobile){await act(c.dot);await sleep(140);await act(c.dot);await sleep(190)}
   else{await act(c.dot);await sleep(100);obs.DOTvisit=await read();await diagram()}
   obs.motion.box3=await box('east');obs.afterToggle=await details();await shot('16-toggle');
   await act('#fit');await sleep(250);obs.motion.box4=await box('east');
   await target('west');obs.neatoWest=await details();await target('east');obs.neatoEast=await details();await shot('17-neato-east');
 }
 async function saveReview(name){
   if(!await shown('#save')){
    await act('#share');await useDownload('#share-dialog .save-review',name);if(await shown('dialog[open] [aria-label="Close"]'))await act('dialog[open] [aria-label="Close"]')
   }else await useDownload('#save',name);
 }
 async function loadReview(name,marker){
   await menu();event('filechooser',[c.load,name]);
   await e.open(c.load,file(name));await sleep(620);await node('east').waitFor();
   obs[marker]=await details();await shot(marker);
 }
 async function visitBoth(marker){
   await target('west');obs[marker+'West']=await details();await target('east');obs[marker+'East']=await details();
 }
 async function transfer(){
   stage='G07-save';await saveReview('review.json');
   await orig();obs.backOriginal=await info();await shot('24-back-original');
   await loadReview('review.json','25-resumed');await visitBoth('resumed');
   stage='G08-receiver';await e.context.close();
   await open('receiver');await loadReview('review.json','26-receiver');await visitBoth('receiver');
   stage='G09-edit';await act('#note');await key('Control+End');await key('Shift+Home');await ins('已核，保留原圖');await sleep(260);
   obs.receiverEdit=await details();await visitBoth('continued');await shot('27-amended');
   await saveReview('continued.json');await e.context.close();
   await open('reopened');await loadReview('continued.json','28-reopened');await visitBoth('reopened');
   await saveReview('reexport.json');await native('svg','reexport.svg');await sleep(160);
   obs.afterExport=await details();await shot('29-reexport');
 }
 async function work(){
   const source=mobile?(w===320?'1440x900':'320x480'):'390x640';
   let from=path.join(__dirname,process.argv[5]||'first',a,source,'review.json');
   let better=path.join(__dirname,process.argv[6]||'recovery',a,source,'review.json');
   if(fs.existsSync(better))from=better;
   obs.source=path.relative(__dirname,from);
   await open('cross-size');
   await loadReview(path.relative(out,from),'received');
   if(!mobile){
     await safe('keyboard-nodes',async()=>{
       await act('#fit');
       const trail=obs.tabTrace=[];
       for(let n=0;n<34;n++){
        await key('Shift+Tab');
        const t=await p.evaluate(()=>{
          const focus=document.activeElement;
          return {tag:focus.localName,id:focus.id,title:focus.getAttribute('aria-label'),node:focus.matches('g.node')?focus.querySelector('title')?.textContent:null}
        });trail.push(t);
        if(t.node==='west'){await key('Enter');await sleep(130);obs.tabWest=await details();await shot('keyboard-west');break}
        if(t.tag==='textarea' && !t.id){await key('Escape');break}
       }
       if(!obs.tabWest)await target('west');
       await key('Shift+Tab');
       obs.backFocus=await p.evaluate(()=>document.activeElement.outerHTML.slice(0,210));
       if(obs.backFocus.includes('node')){await key('Space');await sleep(120);obs.tabEast=await details();}
     });
   }
   await target('east');await act('#note');await key('Control+End');await ins('（繼續）');await sleep(140);obs.localEdit=await details();
   await key('Control+z');await sleep(160);obs.undoNote=await details();await key('Control+Shift+z');await sleep(120);obs.redoNote=await details();
   await target('west');obs.switchWest=await details();await target('east');obs.switchEast=await details();
   await shot('note-edit');
   await safe('editor-controls',async()=>{
     await dot();await key('Control+End');await ins('// toolbar\n');await sleep(530);
     obs.typed=await read();
     await act('#undo');await sleep(140);obs.undoButton=await read();
     await act('#redo');await sleep(110);obs.redoButton=await read();
     await act('#undo');await sleep(290);
     await act(a==='Y35'?'#find':'#search');
     await waitElm('.ace_search_field');obs.focus0=await read();await sleep(520);obs.focusWait=await read();await shot('before-entry');
     await key('Control+a');await ins('standby -> west');await sleep(190);obs.searchButton=await read();await shot('search-button');
     if(obs.searchButton.text!==input){
       await key('Control+z');await sleep(400);obs.recoveredViaUndo=await read();
       await act('.ace_search_field:visible >> nth=0');await key('Control+a');await ins('standby -> west');await sleep(220);obs.recoveredSearch=await read();await shot('recovered-search');
     }
     let close=loc('.ace_search .ace_searchbtn_close, .ace_search .ace_searchbtn.ace_searchbtn_close, .ace_search .ace_searchbtn_close').first();
     if(await shown(close))await act(close);else await key('Escape');
     await diagram();obs.end=await details();await shot('end');
   });
   await safe('reload',async()=>{
    obs.reloadURL=p.url();await p.reload();await p.locator('#review g.node').first().waitFor();await sleep(330);obs.reload=await details();await shot('reload');
   });
 }
 try{
  if(base)await legacyFlow();else await work();
 }catch(err){await fail(stage||'init',err)}
 finally{for(const ctx of browser.contexts())await ctx.close();log.ended=new Date().toISOString();save();console.log(a,w,'end',log.actualDownloads.length,log.firstFailures.map(f=>f.label))}
}
async function main(){
 const browser=await launch(),dir=process.argv[2]||('replay-'+Date.now());
 const order=process.argv[3]?process.argv[3].split(','):aliases;
 try{
  for(const a of order)for(const z of sizes){if(process.argv[4] && !process.argv[4].split(',').includes(String(z[0])))continue;
   if(fs.existsSync(path.join(__dirname,dir,a,z.join('x'),'run.json')))throw Error('Choose a new output folder to preserve this run.');
   await run(browser,a,z,dir);
  }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
