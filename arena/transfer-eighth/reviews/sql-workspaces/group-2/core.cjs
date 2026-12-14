async function focus(sel,rev=false){
 let l=L(sel),count=0,path=[];
 for(;count<68;count++){
 if(await l.count()===1&&await l.evaluate(e=>document.activeElement===e||e.matches(':focus')||e.contains(document.activeElement)))break;
 const target=await p.evaluate(()=>{let a=document.activeElement;return a.id||a.getAttribute('aria-label')||a.innerText?.slice(0,26)||a.tagName});
 path.push(target);
 if(target==='editor'&&!rev){await p.keyboard.press("Escape");path.push("@Escape");if((await p.evaluate(()=>document.activeElement.id))!=='editor') continue;}
 await p.keyboard.press(rev?'Shift+Tab':'Tab');
 }
 const style=await p.evaluate(()=>{let a=document.activeElement,r=a.getBoundingClientRect(),s=getComputedStyle(a);return {focusVisible:a.matches(':focus-visible'),outline:s.outline,boxShadow:s.boxShadow,rect:[r.x,r.y,r.width,r.height]}});log("focus",{to:l.toString(),rev,count,path,style});if(count>=68)throw Error("unreachable "+l.toString()+" via "+path.join("/"))
}
async function activate(sel,rev){await focus(sel,rev);await press('Enter');await sleep(90)}
async function keywrite(sel,str,rev){await focus(sel,rev);await press("Control+a");await input(str)}
async function keyfile(sel,file){await focus(sel);const [pick]=await Promise.all([p.waitForEvent('filechooser',{timeout:2500}),press('Enter')]);await pick.setFiles(file);log("file",file);await sleep(360)}

const {A,B,C}=JSON.parse(fs.readFileSync("../../judging/queries.json","utf-8")),D={name:"Notes — 回訪",newName:"Notes — 105 回訪",currentSQL:"SELECT note FROM bookings WHERE booking_id = 105;",note:""},BD=B.currentSQL.replace("booking_id;","booking_id DESC;"),selSQL="SELECT COUNT(*) AS workshop_count FROM workshops;",probeSQL="SELECT * FROM absent_review_probe;\n"+selSQL;
const verifySQL="SELECT b.booking_id,b.status,b.paid_twd,b.note,(SELECT count(*) FROM people) AS people,(SELECT count(*) FROM workshops) AS workshops,(SELECT count(*) FROM bookings) AS bookings,(SELECT count(*) FROM confirmed_roster) AS confirmed_count,(SELECT sum(paid_twd) FROM bookings) AS total_paid FROM bookings b WHERE b.booking_id=105;";
const V={name:"Verification",note:"",currentSQL:verifySQL};
const order=["Y17","Y08","Y18","Y11"],i=order.indexOf(alias),pick=(...x)=>x[i];
let keyboard=false,stage,record=[],root=process.env.DEST||"core",H,Hout,desc,sqlfile,drawer,initial;
async function show(){return await p.evaluate(()=>{const e=document.querySelector("#editor"),r=document.querySelector("#result"),d=document.activeElement;return{editor:e?.value??e?.innerText,note:document.querySelector("#note")?.value??document.querySelector("#note-preview")?.innerText??document.querySelector("#note")?.innerText,body:document.body.innerText,rows:r?Array.from(r.querySelectorAll("tr"),t=>Array.from(t.cells,x=>x.innerText.trim())):[],active:d?.id||d?.getAttribute("aria-label")||d?.innerText?.slice(0,40),viewport:{width:innerWidth,height:innerHeight,visualViewportScale:visualViewport.scale},scrollWidth:document.documentElement.scrollWidth}})}
async function state(label,shot=false){await sleep(110);let v=await show();if(shot){v.screenshot=label+".png";await p.screenshot({path:dir+"/"+v.screenshot})}log(label,v);return v}
function counts(){const n=kind=>events.filter(e=>e.action===kind).length;return{tap:n("tap"),click:n("click"),keystrokes:n("key")+events.filter(e=>e.action==='focus').reduce((n,e)=>n+e.data.path.length,0),textEntry:n("insert")}}
function flush(outcome){record.push({stage,outcome,events,at:new Date().toISOString(),...counts()});save(dir+"/actions.json",{alias,configuredViewport:{width:w,height:h},...initial,record});say('finished',alias,w,stage,outcome);events=[]}
async function shotFailure(e){const f="stop-"+stage;const v=await state(f,true).catch(()=>({}));log("stop",e.message);say('STOP',alias,w,stage,e.message.slice(0,300),v.body?.slice(-460));await ui().catch(()=>{});flush('interrupted')}
async function init(){[w,h]=sizes[idx];mob=idx>0;dir=root+'/'+alias+'/'+w+'x'+h;if(fs.existsSync(dir+"/actions.json"))throw Error("Use another directory for a separate attempt");fs.mkdirSync(dir,{recursive:true});events=[];initial={};stage='SW01'}
async function enter(el,rev=false){if(keyboard)await activate(el,rev);else await click(el)}
async function change(el,s,rev=false){if(keyboard)await keywrite(el,s,rev);else await write(el,s)}
async function runSQL(s){if(s!==undefined)await change('#editor',s);if(keyboard){await focus("#editor");await press("Control+Enter")}else await click("#execute");await sleep(130)}
async function schema(tag){await enter("#show-tables");await state(tag+"-tables");await enter(btn("workshops"));await state(tag+"-schema",true)}
async function native(){
 stage="SW01";for(let fmt of ['sql','sqlite']){
 const src='fixtures/workshop.'+fmt;
 initial=await open(mob?'site/#'+src:'site/index.html');
 if(!mob){const sourceFile=path.resolve('../..',src);{log('native picker via file control',src);let el=L("button:visible,label:visible").filter({hasText:/open file/i}).first();await choose(el,sourceFile)}}
 await sleep(360);await state('native-'+fmt);
 await runSQL(verifySQL);await state('counts-'+fmt,true);
 for(const [table,q] of Object.entries({people:"* FROM people ORDER BY person_id",bookings:"*,note IS NULL AS null_note FROM bookings ORDER BY booking_id",workshops:"* FROM workshops ORDER BY workshop_id",confirmed_roster:"* FROM confirmed_roster ORDER BY workshop_id,person_id"})){await runSQL("SELECT "+q+";");await state(fmt+"-"+table)}
 await runSQL("SELECT * FROM absent_review_probe;");await state("native-error-"+fmt);await schema(fmt);
 if(!mob){let a=p.getByRole('link',{name:/settings/i}).first();if(await a.isVisible())await click(a);else await p.goto(base+"/site/settings.html")}else await p.goto(base+"/site/settings.html");
 await sleep(200);if(!p.url().includes("settings.html"))await p.goto(base+"/site/settings.html");log("settings URL",p.url());await state("settings-"+fmt);await c.close();c=null;
 }
 flush("observed")
}

const ws=pick('#workspace','#workspace','#workspace-toggle','#workspace'),exportEl=pick('#export','#export-workspace','#export-workspace','#export'),importEl=pick('#import','#import-workspace','#open-workspace','#import'),switchEl=pick('#switcher','#switch-query','#choose-query','#choose'),createEl=pick(idx>0?'#phone-create':'#create','#save-query','#create-query','#save-query'),submitEl=pick('#submit-name','#submit-query','#submit-query',null);
async function sw(n){
 if(mob)await enter(switchEl,true);
 let candidates=p.getByRole('button',{name:new RegExp(n)});
 const el=(alias==="Y18"||alias==="Y11"&&!mob)?candidates.first():candidates.last();
 await enter(el,!mob);await sleep(70)
}
async function nameDialog(n,t,which){
 await change('#query-name',n);
 if(t&&i!==3)await change(i===0?'#new-note':'#query-note',t);
 await enter(i===3?btn(which).last():submitEl);
 if(t&&i===3){if(!await L('#note').isVisible())await enter('#note-button',true);await change('#note',t)}
}
async function create(q,str,first=false){
 const n=q.originalName||q.name,s=str??q.currentSQL;
 if(first||i===1){
 if(!first){if(mob)await enter(switchEl,true);await enter('#new-query',true)}
 await change('#editor',s);await enter(createEl,true);await nameDialog(n,q.note,'Save query')
 }else{
 if(i===3){if(mob)await enter(switchEl,true);await enter('#new',true)}
 else await enter(createEl,true);
 await nameDialog(n,q.note,'Create');await change('#editor',s)
 }
 await sleep(115)
}
async function rename(n){
 if(i===0&&mob)await enter('#more',true);
 if(i===3)await enter('#options',true);
 await enter(pick('#rename','#edit-query','#edit-query','#rename'),i!==3&&!mob);
 log('rename form',await p.evaluate(()=>Array.from(document.querySelectorAll("input,textarea")).filter(e=>e.getClientRects().length).map(e=>[e.id,e.value])));
 await nameDialog(n,null,'Rename')
}
async function remove(undo=false){
 if(i===0&&mob)await enter('#more',true);
 if(i===3)await enter('#options',true);
 if(i===1||i===2)await enter('#edit-query',true);
 await enter(i===0||i===3?'#remove':btn(/Remove/i).last(),i===0&&!mob);
 if(undo){await state("B-removed",true);await enter(btn(/^undo/i));await state("B-undo",true)}
 else await state("verification-removed")
}
async function download(el,tag){
 if(!keyboard)return await dload(el,tag+"-");
 await focus(el);
 const [d]=await Promise.all([p.waitForEvent("download",{timeout:3200}),press("Enter")]);
 const f=dir+'/'+tag+'-'+d.suggestedFilename();await d.saveAs(f);log("download",f);await sleep(90);return f
}
async function closePanel(){
 if(await L(exportEl).isVisible()){
 if(keyboard)await press('Escape');
 else if(i===0)await click(btn(/Close workspace/i));
 else if(i===1)await click('#close-files');else await click(ws);
 }
 await sleep(100)
}
async function jsonOut(tag){
 await enter(ws,true);const file=await download(exportEl,tag);await closePanel();return file
}
async function jsonIn(file){
 await open("site/index.html");await state("fresh-receiver");await enter(ws,true);
 if(keyboard)await keyfile(importEl,file);else await choose(importEl,file);
 await sleep(240);await state("imported-"+stage)
}
async function sqlOut(){
 if(i===0&&mob)await enter('#more');
 if(i===1||i===3)await enter(ws,true);
 const f=await download(pick('#download-sql','#download-query','#download-query','#download'),'A2');await closePanel();return f
}
async function verification(tag){
 await create(V);await runSQL();await state(tag,true);await remove()
}
async function filter(){
 if(i!==0)return;
 if(mob)await enter(switchEl);
 await change('#search','Attendance');await state('filtered',true);
 if(mob)await enter(btn(/Close queries/i));await state('after-filter')
}
async function reopen(){
 log('same-context close',p.url());await p.close();p=await c.newPage();p.setDefaultTimeout(2200);p.on('dialog',async d=>{log('dialog',d.message());await d.accept()});
 await p.goto(base+"/site/index.html");log('same-context open',p.url());await sleep(640);await state('reopened-A',true)
}
async function selectShortcut(){
 if(!keyboard)await click('#editor');else await focus('#editor');await press("Control+End");
 for(let k=0;k<selSQL.length;k++)await press('Shift+ArrowLeft');
 const selection=await p.evaluate(()=>getSelection().toString());log("selection-before-execute",selection);
 if(selection!==selSQL)throw Error("Selection differs: "+selection);
 await press("Control+Enter");await sleep(120);await state("selected-count",true);await schema("selection")
}
async function corePart(){
 keyboard=!mob;stage='SW02';initial=await open();await state('source');
 await create(A,A.originalSQL,true);await state('A-before-run',true);await runSQL();await state('A-original',true);flush("observed");
 stage="SW03";await create(B);await state('B-before-run');await sw(A.name);await state('A-return');await change('#editor',A.currentSQL);await sw(B.originalName);await state('B-current');await sw(A.name);await state('A-current',true);await jsonOut('drafts');flush("observed");
 stage="SW04";await sw(B.originalName);await rename(B.name);await state("B-renamed");await jsonOut("renamed");await remove(true);
 if(!(await show()).editor?.includes('paid_twd = 0'))await sw(B.name);
 await state("B-restored");await sw(A.name);await state("A-after-undo");await jsonOut("restored");flush("observed");
 stage="SW05";await create(C,probeSQL);await state('C-probe');await selectShortcut();await sw(A.name);await state('A-after-selection');flush("observed");
 stage="SW06";await sw(C.name);await change('#editor',C.currentSQL);await state('C-not-run');await sw(A.name);await verification("before-update");await sw(C.name);await state('C-ready');await runSQL();await state('C-result',true);await verification('after-update');await sw(A.name);await sleep(520);await state('H-current');Hout=await jsonOut("before-close");await sleep(460);flush("observed");
 stage="SW07";await reopen();await verification('reopen-verify');await sw(A.name);await state("again-A");flush("observed");
 stage="SW08";await filter();H=await jsonOut('H');await state('H-exported');flush("observed");
 stage="SW09";sqlfile=await sqlOut();await state('sql-exported');flush("observed");
 stage="SW10";await jsonIn(H);await sw(B.name);await runSQL();await state("received-B",true);await verification("received-verify");await sw(A.name);await state("received-A");await jsonOut("received");flush("observed");
}
async function keyD(){
 stage="SW11";keyboard=true;await create(D);await state('D-created');await sw(A.name);await sw(D.name);await focus('#editor');await state('D-focused',true);await press('Control+Enter');await sleep(180);await state('D-result',true);await rename(D.newName);await state('D-renamed');await sw(A.name);await state('return-A');await jsonOut("keyboard");flush("observed")
}
async function touch(){
 stage="SW12";keyboard=false;await jsonIn(H);await sw(B.name);await state("touch-B");await change("#editor",BD);await sw(A.name);await state("touch-A");await sw(B.name);await state("touch-desc",true);
 desc=await jsonOut("descending");await jsonIn(desc);await state("received-desc",true);await sw(A.name);await state("received-touch-A");await sw(B.name);await state("received-touch-B");await jsonOut("re-export");flush("observed")
}
async function main(){
 await init();if(process.env.NATIVE)try{await native()}catch(e){await shotFailure(e);if(c)await c.close();c=null}
 try{await corePart();await keyD()}catch(e){await shotFailure(e)}
 if(H)try{await touch()}catch(e){await shotFailure(e)}
 if(c)await c.close()
}

