const {start,save,root,out,input,shot,buttons}=require('./common.cjs');
const {load,press,hit,button,note}=require('./ui.cjs');
const fs=require('node:fs'),path=require('node:path');
const checks=require(path.join(root,'checks.json')).checks;
const extra='\nEvening log: Léo revisited the south gate.\n';
const edited=input+extra, legacy='# Old draft\n\nLéo — saved before bookmarks.\n';
const expectedNames=['North gate','South gate'];
const cm=p=>p.locator('.CodeMirror');
const getValue=p=>cm(p).evaluate(e=>e.CodeMirror.getValue());
const line=p=>cm(p).evaluate(e=>e.CodeMirror.getCursor().line+1);
const focus=p=>p.locator('.CodeMirror textarea').first().focus();
const wait=(p,n=250)=>p.waitForTimeout(n);
const keys=async(p,key)=>{await p.keyboard.press(key);await wait(p,120)};
const dialogs=[];
function setup(p){p.on('dialog',d=>{dialogs.push(d.message());d.accept()})}
const headings=['Field notes: observation workshop','Before you start','Notes','What counts','Repeat visits','Notes','Handoff'];
const marker=async(p,name)=>{await keys(p,'Alt+b');await nameMark(p,name)};
async function nameMark(p,name){
 const box=p.getByRole('dialog').getByRole('textbox');await box.fill(name);await keys(p,'Enter');await wait(p,210)
}
async function marks(p){
 return p.locator('#marks,#bookmarks').evaluate(e=>e.innerText)
}
async function jump(p,where){await press(p,where);await wait(p,180);return line(p)}
async function render(p,html){
 return p.evaluate(h=>{
 const e=h===null?document.querySelector('#out'):new DOMParser().parseFromString(h,'text/html').body;
 return {titles:Array.from(e.querySelectorAll('h1,h2,h3'),t=>t.tagName+' '+t.textContent),
 table:Array.from(e.querySelectorAll('table tr'),r=>Array.from(r.cells,c=>c.textContent)),
 list:Array.from(e.querySelectorAll('ul li'),li=>li.textContent.trim()),boxes:Array.from(e.querySelectorAll('ul li input[type=checkbox]'),b=>b.checked),
 code:e.querySelector('pre code')?.textContent,footnote:e.querySelector('.footnote-item')?.textContent,reference:e.querySelector('.footnote-ref')?.textContent,
 edited:e.textContent.includes('Evening log: Léo revisited the south gate.')};
 },html??null)
}
async function download(p,format,dir){
 await press(p,p.locator('#savebutton'));
 const [d]=await Promise.all([p.waitForEvent('download',{timeout:4500}),press(p,p.locator('#saveas-'+format))]);
 const relative=dir+'/exports/'+d.suggestedFilename();await d.saveAs(path.join(out,relative));return relative
}
const exists=(name)=>fs.existsSync(path.join(out,name));
const file=name=>fs.readFileSync(path.join(out,name));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const bothNames=s=>expectedNames.every(n=>s.includes(n))&&!s.includes('Temporary')&&!s.includes('First draft');
const okLayout=async p=>p.evaluate(()=>{
 const r=document.querySelector('.CodeMirror').getBoundingClientRect();
 const center=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
 return {editorVisible:!!center?.closest('.CodeMirror'),width:r.width,height:r.height,viewport:innerWidth,pageWidth:document.documentElement.scrollWidth}
});
async function oldAndEmpty(open,entry,alias,result,record){
 const p=await open(entry,[1440,900],async p=>{setup(p);await p.addInitScript(val=>localStorage.setItem('content',val),legacy)});
 const log=result.legacy={};
 try{
 log.old=await getValue(p);log.title=await p.locator('#out h1').first().textContent();
 record(11,log.old===legacy&&log.title==='Old draft',log.old,'input/old.md',await shot(p,alias+'/legacy.png'));
 await focus(p); await keys(p,'Control+a');await keys(p,'Backspace');await wait(p);
 log.empty=await getValue(p);log.headings=await p.locator('#out h1,#out h2,#out h3').count();
 log.emptyNav=await p.locator(alias==='M07'?'#tree':'#chapters').innerText();
 await shot(p,alias+'/empty.png');
 await p.keyboard.insertText('# Back to work');await wait(p,330);
 log.after=await getValue(p);log.live=await p.locator('#out h1').allTextContents();
 record(12,log.empty===''&&log.headings===0&&log.after==='# Back to work'&&log.live.includes('Back to work'),log,'input/old.md',alias+'/empty.png',await shot(p,alias+'/typing.png'));
 const test={b:'**text**',i:'_text_',k:'\u0060text\u0060',l:'<kbd>text</kbd>'};
 result.shortcuts=[];
 for(const [key,expected] of Object.entries(test)){
 await keys(p,'Control+a');await p.keyboard.insertText('text');await wait(p,145);
 await keys(p,'Control+a');await keys(p,'Control+'+key);
 result.shortcuts.push({key:'Ctrl+'+key.toUpperCase(),expected,actual:await getValue(p)});
 }
 }finally{await p.context().close()}
}
async function main({open,entries,viewports,version}){
 const report={group:3,reviewer:'configured gpt-6.3-astra / max',tokens:null,browser:version,startedAt:new Date().toISOString(),products:{}};
 save('input/edited.md',edited);save('input/old.md',legacy);save('input/handout.md',input);
 const visual=JSON.parse(fs.readFileSync(path.join(exists('visual/observations.json')?out:__dirname,'visual/observations.json')));
 for(const {alias,entry} of entries){
 const product=report.products[alias]={entry,checks:checks.map((check,i)=>({id:i+1,check,status:'blocked',actual:'流程尚未完成',evidence:[alias+'/observations.json']}))};
 const result={alias,startedAt:new Date().toISOString(),errors:[]};dialogs.length=0;
 const record=(n,ok,actual,...evidence)=>{Object.assign(product.checks[n-1],{status:ok?'passed':'failed',actual,evidence: [...new Set([alias+'/observations.json',...evidence])]})};
 const interruption=async(stage,e,p)=>{let screen=null;if(p&&!p.isClosed())screen=await shot(p,alias+'/'+stage+'-interrupted.png');result.errors.push({stage,error:String(e),screen,controls:p?await buttons(p):[]});console.log(alias,stage,String(e))};
 try{await oldAndEmpty(open,entry,alias,result,record)}catch(e){await interruption('legacy',e)}
 const p=await open(entry,[1440,900],setup);
 const chapters=alias==='M07'?'#tree':'#chapters';
 let jfile;
 try{
 await load(p);
 const initial=await getValue(p);
 result.source={opened:initial===input,bytes:Buffer.byteLength(initial),editor:await cm(p).evaluate(e=>({type:e.CodeMirror.constructor.name,mode:e.CodeMirror.getOption('mode'),backdrop:e.CodeMirror.getOption('backdrop')}))};
 result.render=await render(p); const r=result.render;
 result.chapters=await p.locator(chapters+' button').evaluateAll(list=>list.map(b=>{
  const s=b.style.getPropertyValue('--indent')||b.style.getPropertyValue('--depth');
  return {text:b.innerText,label:b.getAttribute('aria-label'),indent:s,visible:b.getBoundingClientRect().height>0}
 }));
 const cs=result.chapters;
 const levels=[1,2,2,3,2,2,3];
 const hlist=headings.map((h,i)=>'H'+levels[i]+' '+h);
 const exact=cs.length===7&&cs.every((c,i)=>c.text.includes(headings[i])&&!c.text.includes('This is code, not a chapter'))&&same(hlist,r.titles);
 const initVisual='visual/'+alias+'/1440x900-initial.png';
 record(3,exact&&r.code?.includes('## Notes'),{chapters:cs.map(c=>c.text),code:r.code},initVisual);
 const offsets=cs.map(c=>parseInt(c.indent,10));
 record(4,exact&&cs.every(c=>c.visible)&&offsets[0]<offsets[1]&&offsets[1]<offsets[3],{levels:r.titles,indents:cs.map(c=>c.indent)},initVisual);
 result.layout=await okLayout(p);
 const mobile=visual.observations.filter(v=>v.alias===alias&&v.method==='touch');
 const layout={desktop:result.layout,touch:mobile.map(v=>({size:v.viewport,closed:v.closedOnJump,mark:v.bookmark[0]}))};
 record(13,result.layout.editorVisible&&result.layout.pageWidth<=1440&&mobile.length===4&&mobile.every(v=>v.closedOnJump&&v.bookmark[0]?.includes('35')&&!v.error),layout,initVisual,...mobile.flatMap(v=>['editor','modified','return'].map(s=>'visual/'+alias+'/'+v.viewport.join('x')+'-'+s+'.png')));
 await focus(p);await keys(p,'Control+End');await p.keyboard.insertText(extra);await wait(p,430);
 result.source.afterTyping=(await getValue(p))===edited;result.source.live=(await render(p)).edited;
 record(1,result.source.opened&&result.source.afterTyping&&result.source.live&&result.source.editor.backdrop==='gfm',result.source,'input/edited.md',await shot(p,alias+'/live.png'));
 await keys(p,'Control+z');result.source.undo=(await getValue(p))===input;
 await keys(p,'Control+Shift+z');result.source.redo=(await getValue(p))===edited;
 if(!result.source.redo&&result.source.undo){await keys(p,'Control+End');await p.keyboard.insertText(extra);await wait(p,430)}
 result.navShortcut=({M07:'Alt+j',M11:'Alt+c',M09:'Alt+n',M02:'Alt+n'})[alias];
 await keys(p,result.navShortcut);
 result.navFocus=await p.evaluate(()=>document.activeElement.outerHTML.slice(0,180));
 result.jumps=[];
 for(const i of [0,1]){
 result.jumps.push(await jump(p,note(p,i)));
 await shot(p,alias+'/notes-'+(i+1)+'.png')
 }
 record(2,same(result.jumps,[14,35]),result.jumps,alias+'/notes-1.png',alias+'/notes-2.png');
 await keys(p,'Alt+r');await wait(p,240);
 result.read={visible:await p.locator('#out').isVisible(),editing:await cm(p).isVisible(),notes:await p.locator('#out h2').filter({hasText:'Notes'}).nth(1).boundingBox()};
 await shot(p,alias+'/read.png');await keys(p,'Alt+r');await wait(p,240);
 result.read.returned=await line(p);result.read.editor=await cm(p).isVisible();
 await jump(p,note(p,0));await marker(p,'First draft');result.add=await marks(p);
 await hit(p,/^Rename .*First draft/);await nameMark(p,'North gate');result.rename=await marks(p);
 result.targetSouth=await jump(p,p.locator(chapters).getByRole('button',{name:/\bNotes\b/}).filter({hasNotText:/Field notes/i}).nth(1));await marker(p,'South gate');await hit(p,/What counts/);await marker(p,'Temporary');result.beforeRemoval=await marks(p);
 await hit(p,/^Remove .*Temporary/);
 if(await p.getByRole('dialog').isVisible())await press(p,p.getByRole('dialog').getByRole('button',{name:'Remove',exact:true}));
 await wait(p,220);result.afterRemoval=await marks(p);
 record(5,result.add.includes('First draft')&&result.rename.includes('North gate')&&result.beforeRemoval.includes('Temporary')&&bothNames(result.afterRemoval),{added:result.add,renamed:result.rename,beforeRemoval:result.beforeRemoval,afterRemoval:result.afterRemoval},await shot(p,alias+'/names.png'));
 result.bookmarkJump=await jump(p,button(p,/^South gate/i));
 await keys(p,'Control+s');await wait(p,350);
 result.local=await p.evaluate(()=>localStorage.getItem('content'));
 await p.reload({waitUntil:'load'});await wait(p,450);
 result.reopen={content:await getValue(p),marks:await marks(p),jumps:[]};
 if(bothNames(result.reopen.marks))for(const n of [/^North gate/i,/^South gate/i])result.reopen.jumps.push(await jump(p,button(p,n)));
 record(6,result.reopen.content===edited&&bothNames(result.reopen.marks)&&same(result.reopen.jumps,[14,35]),{draft:result.reopen.content===edited,marks:result.reopen.marks,jumps:result.reopen.jumps},await shot(p,alias+'/reload.png'));
 result.exports={};
 for(const format of ['markdown','html','workspace']){
 try{result.exports[format]=await download(p,format,alias)}
 catch(e){await interruption(format,e,p);await keys(p,'Escape')}
 }
 const {markdown,html,workspace}=result.exports;jfile=workspace;
 if(markdown){const raw=file(markdown);
 record(8,raw.equals(Buffer.from(edited)),{bytes:raw.length,expectedBytes:Buffer.byteLength(edited),exact:raw.equals(Buffer.from(edited))},'input/edited.md',markdown)}
 if(html){
 result.html=await render(p,file(html).toString('utf8'));
 const okRender=x=>same(x.table,[['Visit','Start','Duration'],['First','07:30','20 min'],['Second','17:00','20 min']])&&same(x.boxes,[false,true])&&x.code?.includes('# This is code, not a chapter\n## Notes')&&x.footnote?.includes('Preserve the observation')&&x.reference==='[1]';
 record(9,okRender(r)&&okRender(result.html),{table:r.table,checkboxes:r.boxes,list:r.list,code:r.code,footnote:r.footnote,reference:r.reference,exportedCheckboxes:result.html.boxes},initVisual,html)
 }
 if(!await p.locator('#nightbutton').isVisible())await press(p,p.locator('#more'));
 await press(p,p.locator('#nightbutton'));await wait(p);
 result.night=await p.evaluate(()=>({enabled:document.body.classList.contains('nightmode'),pressed:document.querySelector('#nightbutton').getAttribute('aria-pressed'),background:getComputedStyle(document.querySelector('#out')).backgroundColor}));
 await shot(p,alias+'/night.png');
 const orig={open:result.source.opened,save:result.local===edited,shortcuts:result.shortcuts,html:!!result.html?.edited&&same(result.html.titles,hlist),read:result.read,night:result.night};
 record(10,orig.open&&orig.save&&orig.shortcuts?.length===4&&orig.shortcuts.every(t=>t.actual===t.expected)&&orig.html&&orig.read.visible&&!orig.read.editing&&orig.read.editor&&orig.read.returned===35&&orig.night.enabled,orig,alias+'/night.png',alias+'/read.png',...(html?[html]:[]));
 }catch(e){await interruption('editor',e,p)}
 finally{await p.context().close()}
 if(jfile){
 const fresh=await open(entry,[1440,900],setup);
 try{
 const raw=JSON.parse(file(jfile).toString('utf8'));
 result.transfer={names:raw.bookmarks.map(b=>b.name),text:raw.markdown===edited};
 await load(fresh,path.join(out,jfile));
 result.transfer.content=await getValue(fresh);result.transfer.marks=await marks(fresh);result.transfer.jumps=[];
 if(bothNames(result.transfer.marks))for(const n of [/^North gate/i,/^South gate/i])result.transfer.jumps.push(await jump(fresh,button(fresh,n)));
 const t=result.transfer;
 record(7,t.text&&same(t.names.slice().sort(),expectedNames)&&t.content===edited&&bothNames(t.marks)&&same(t.jumps,[14,35]),{draft:t.content===edited,marks:t.marks,names:t.names,jumps:t.jumps},jfile,await shot(fresh,alias+'/fresh.png'))
 }catch(e){await interruption('fresh',e,fresh)}
 finally{await fresh.context().close()}
 }
 result.dialogs=dialogs.slice();result.finishedAt=new Date().toISOString();
 save(alias+'/observations.json',result);
 for(const row of product.checks)if(row.status==='blocked')row.actual=result.errors.map(e=>e.stage+' '+e.error).join('\n')||'未完成';
 console.log(alias,product.checks.map(c=>c.id+'='+c.status).join(' '));save('functions.json',report)
 }
 report.finishedAt=new Date().toISOString();save('functions.json',report)
}
start(main).catch(e=>{console.error(e);process.exitCode=1})

