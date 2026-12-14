const {wait}=require('./common.cjs')
function controls(b,log=[],keyboard=false){
 const {p,L,K,width,a,origin}=b;
 const mobile=width<500;
 const loc=t=>typeof t==='string'?L(t):t;
 async function reach(el){
  await el.waitFor({state:'visible',timeout:1600})
  let n=0,chain=[],reverse=false
  while(!await el.evaluate(e=>e===document.activeElement)){
   const here=await p.evaluate(()=>{let e=document.activeElement;return e.id||e.title||e.innerText?.trim().slice(0,24)||e.tagName})
   chain.push(here)
   if(here==='editor'){await K("Escape");chain.push('Esc');if(a==='Y06')reverse=!(await el.evaluate(e=>e.id==='more'));if(await el.evaluate(e=>e===document.activeElement))break}
   if(++n>36)throw Error('Tab path to '+el+' repeated: '+chain.join('/'))
   await K(reverse?'Shift+Tab':'Tab')
  }
  const focus=await el.evaluate(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return {visible:e.matches(':focus-visible'),outline:s.outline,shadow:s.boxShadow,border:s.borderLeft,onScreen:r.right>0&&r.bottom>0&&r.x<innerWidth&&r.y<innerHeight}})
  log.push({to:String(el),tabCount:n,reverse,via:chain,focus});return focus
 }
 async function hit(t){let el=loc(t);log.push((keyboard?'kbd ':mobile?'tap ':'click ')+String(t));if(keyboard){await reach(el);await K("Enter")}else await b.tap(el)}
 async function enter(t,v){log.push('edit '+String(t)+' → '+v);if(keyboard)await reach(loc(t));else await b.tap(loc(t));await b.type(v)}
 const editor=sql=>enter('#editor',sql),run=()=>hit('#execute')
 const by=(s,name)=>L(s).filter({hasText:name}).first()
 async function download(f,click){const ready=p.waitForEvent('download',{timeout:4500}).catch(()=>null);await click();const d=await ready;if(!d)throw Error('No download');await d.saveAs(f);log.push('download '+d.suggestedFilename()+' to '+f);return d.suggestedFilename()}
 async function upload(f,click){const ready=p.waitForEvent('filechooser',{timeout:4000}).catch(()=>null);await click();const ch=await ready;if(!ch)throw Error('No file chooser');log.push('file picker '+f);await ch.setFiles(f);await wait(450)}
 const text=()=>L('#editor').innerText(),result=()=>L('#result').innerText();
 const base={reach,run,editor,enter,hit,by,download,upload,text,result}
 switch(a){
 case 'Y15':{
 async function save(name,note,rename=false){await hit(rename?'#edit-query':'#save-query');await enter('#query-name',name);if(note)await enter('#query-note',note);await hit('#submit-query')}
 async function browse(){if(mobile)await hit('#browse')}
 async function add(name,note,sql){await browse();await hit('#new-query');await enter('#query-name',name);if(note)await enter('#query-note',note);await hit('#submit-query');await editor(sql)}
 async function choose(name){await browse();await hit(by('button:not(#edit-query)',name))}
 async function send(f){await hit('#workspace');return download(f,()=>hit('#export-workspace'))}
 async function receive(f){await hit('#workspace');await upload(f,()=>hit('#import-workspace'))}
 return {...base,save,browse,add,choose,send,receive}
 }
 case 'Y01':{
 async function annotate(note){if(!await L('#note').isVisible())await hit('#toggle-note');await enter('#note',note)}
 async function save(name,note){await hit('#edit-query');await enter('#query-name',name);await hit('#submit-name');if(note)await annotate(note)}
 async function browse(){if(mobile)await hit('#show-queries')}
 async function add(name,note,sql){await hit('button[title="New query"]:visible');await enter('#query-name',name);if(keyboard){await reach(L('input[type=radio]:checked'));if(await L('input[type=radio]:checked').inputValue()!=='blank')await K('ArrowRight')}else await hit(by('label','Blank editor'));await hit('#submit-name');await editor(sql);if(note)await annotate(note)}
 async function choose(name){await browse();await hit(by('button:not(#edit-query):visible',name))}
 async function send(f){await hit('#workspace-actions');return download(f,()=>hit('#export-workspace'))}
 async function receive(f){await hit('#workspace-actions');await upload(f,()=>hit('#import-workspace'))}
 return {...base,save,browse,add,choose,send,receive,annotate}
 }
 case 'Y06':{
 async function editForm(name,note){await enter('#name-input',name);if(note)await enter('#note-input',note);await hit(L('dialog:visible button').last())}
 async function save(name,note,rename=false){if(!rename) await hit('#save-query');else if(mobile){await hit('#more');await hit(by('button:visible','Rename & edit note'))}else await hit('#current');await editForm(name,note)}
 async function browse(){if(mobile)await hit('#current')}
 async function add(name,note,sql){await browse();await hit(by('button:visible','+ New'));await editForm(name,note);await editor(sql)}
 async function choose(name){await browse();await hit(by('button:not(#current):visible',name))}
 async function send(f){await hit('#workspace');return download(f,()=>hit('#export'))}
 async function receive(f){await hit('#workspace');await upload(f,()=>hit('#import'))}
 return {...base,save,browse,add,choose,send,receive,editForm}
 }
 case 'Y34':{
 async function editForm(name,note){await enter('#query-name',name);if(note)await enter('#query-note',note);await hit('#commit')}
 async function save(name,note,rename=false){await hit(rename?'#rename':'#save-query');await editForm(name,note)}
 async function browse(){if(mobile)await hit('#switcher')}
 async function add(name,note,sql){await browse();await hit(by('button:visible','New'));await editForm(name,note);await editor(sql)}
 async function choose(name){await browse();await hit(by('button:not(#rename):visible',name))}
 async function send(f){await hit('#workspace');return download(f,()=>hit('#export'))}
 async function receive(f){await hit('#workspace');await upload(f,()=>hit('#import'))}
 return {...base,save,browse,add,choose,send,receive,editForm}
 }
 }
}
module.exports=controls

