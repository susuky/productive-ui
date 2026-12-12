const {serve,ref,app}=require('./serve.cjs');
const fs=require('node:fs'),path=require('node:path'),{isDeepStrictEqual:eq}=require('node:util');
const dir=path.resolve(__dirname,process.env.MEND_OUTPUT||'replay-'+new Date().toISOString().replace(/[:.]/g,'-')),sample=JSON.parse(fs.readFileSync(path.join(app,'sample.json')));
const file=(x)=>path.join(dir,x);
const write=(x,y)=>fs.writeFileSync(file(x),JSON.stringify(y,null,2)+'\n');
const data=({view,...d})=>d;
const row=(d,id)=>d.sessions.find(x=>x.id===id);
function change(d,id,patch){
 const z=structuredClone(d);z.history.push(d.sessions);
 Object.assign(row(z,id),patch);return z
}
function previous(d){
 const z=structuredClone(d);z.sessions=z.history.pop();return z
}
const values=(d)=>({starts:d.sessions.map(x=>x.start),notes:d.sessions.map(x=>x.notes),crew:d.sessions.map(x=>x.volunteers),history:d.history.length,sessionDrafts:d.sessionDrafts,noteDrafts:d.noteDrafts});
const sel={S:'#session-form [type=submit]',N:'#note-form [type=submit]',U:'#undo',F:'#workspace-open',V:'#overlap-apply'};
const dialogs={S:'#editor',N:'#note-editor',F:'#workspace-dialog',V:'#overlap-editor'};
const idle=(p,type)=>p.locator(dialogs[type]).waitFor({state:'hidden'});
const act=(p,target)=>p.viewportSize().width<500?p.locator(target).tap():p.locator(target).click();
async function session(p,id='s1'){await act(p,'[data-edit='+id+']');await p.locator('#editor').waitFor()}
async function note(p,id='s1'){
 if(!await p.locator('[data-note-edit='+id+']').isVisible())await act(p,'[data-notes='+id+']');
 await act(p,'[data-note-edit='+id+']');await p.locator('#note-editor').waitFor()
}
async function details(p){if(!await p.isVisible('#notes'))await act(p,'#session-details summary')}
async function submit(p,type){await act(p,sel[type]);if(dialogs[type])await idle(p,type)}
async function openFile(p,f){await act(p,'#files summary');const [fc]=await Promise.all([p.waitForEvent('filechooser'),act(p,'#open-workspace')]);await fc.setFiles(f);await p.locator('#workspace-open:enabled').waitFor()}
async function editNote(p,id,value){await note(p,id);await p.fill('#note-text',value);await submit(p,'N')}
async function place(p,type,method){
 const el=p.locator(sel[type]);await el.waitFor();await el.scrollIntoViewIfNeeded();
 if(method==='enter'){await el.focus();if(!(await el.evaluate(el=>el===document.activeElement)))throw Error('keyboard focus missed');return}
 const {x,y,width,height}=await el.boundingBox();await p.mouse.move(x+width/2,y+height/2)
}
async function pair(t,p,a,q,b,method='mouse',now=false){
 await Promise.all([place(p,a,method),place(q,b,method)]);
 const press=async(tab,key,T)=>{
 T.start=performance.now();
 if(method==='enter')await tab.keyboard.press('Enter');
 else await tab.mouse.down().then(()=>tab.mouse.up());
 T.sent=performance.now();
 if(!now&&dialogs[key])await idle(tab,key);
 T.done=performance.now()
 };
 const marks={method,a,b,A:{},B:{}};t.actions.push(marks);
 await Promise.all([press(p,a,marks.A),press(q,b,marks.B)]);
}
async function operate(browser,url,name,run,{width=1366,height=900,count=3}={}){
 const contexts=[];const t={name,steps:[],actions:[],errors:[],downloads:[],images:[]};const sub=path.join(dir,name);
 fs.mkdirSync(sub,{recursive:true}); t.check=(label,pass,detail)=>{t.steps.push({label,pass,...(!pass&&detail?{detail}:{})});if(!pass)console.log('FAIL',name,label)};
 t.same=(label,actual,expected)=>t.check(label,eq(actual,expected),{actual,expected});
 t.data=(label,d,e)=>t.check(label,eq(data(d),data(e)),{actual:values(d),expected:values(e)});
 t.ctx=async(w=width,h=height)=>{const context=await browser.newContext({viewport:{width:w,height:h},isMobile:w<500,hasTouch:w<500,locale:'en-US',acceptDownloads:true});context.setDefaultTimeout(4200);contexts.push(context);return context};
 t.page=async (ctx=contexts[0])=>{const p=await ctx.newPage();p.on('pageerror',e=>t.errors.push({pageerror:e.message}));await p.goto(url);await p.locator('#sessions article').first().waitFor();return p};
 t.shot=async(p,label,fullPage=false)=>{let f=name+'/'+label+'.png';await p.screenshot({path:file(f),fullPage,animations:'disabled'});t.images.push(f)};
 t.save=async(p,label)=>{
 if(!await p.isVisible('#export-workspace'))await act(p,'#files summary');
 const [d]=await Promise.all([p.waitForEvent('download'),act(p,'#export-workspace')]);const f=name+'/'+label+'.json';await d.saveAs(file(f));t.downloads.push(f);
 return JSON.parse(fs.readFileSync(file(f)));
 };
 t.pages=async(pages,label)=>Promise.all(pages.map((p,i)=>t.save(p,label+'-'+'ABC'[i])));
 try{
 await t.ctx();const pages=await Promise.all(Array.from({length:count},()=>t.page()));await run(t,...pages);
 if(t.steps.some(s=>!s.pass))await Promise.allSettled(contexts.flatMap(c=>c.pages()).map((p,i)=>t.shot(p,'failure-end-'+i)));
 }catch(e){t.errors.push({exception:e.stack});console.log('ERROR',name,e.message.slice(0,260));await Promise.allSettled(contexts.flatMap(c=>c.pages()).map((p,i)=>t.shot(p,'exception-'+i)))}
 finally{await Promise.allSettled(contexts.map(c=>c.close()))}
 t.pass=!t.errors.length&&t.steps.every(s=>s.pass);write(name+'/checks.json',t);console.log(name,t.pass?'pass':'check',t.steps.length,t.downloads.length);return t
}
async function batch(cases,group){
 fs.mkdirSync(dir,{recursive:true});
 await serve(async(browser,url)=>{
 const all=[];console.log(group,ref,browser.version(),dir);
 for(const item of cases)all.push(await operate(browser,url,...item));
 write(group+'.json',{group,ref,chromium:browser.version(),cases:all.map(t=>({name:t.name,pass:t.pass,failures:t.steps.filter(s=>!s.pass).map(s=>s.label),errors:t.errors.length,checks:t.steps.length,downloads:t.downloads.length,images:t.images.length}))});
 })
}
module.exports={dir,file,write,sample,eq,data,change,row,values,previous,sel,idle,act,session,note,details,submit,openFile,editNote,pair,batch};

