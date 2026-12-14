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
 if(!mob){const sourceFile=path.resolve('../..',src);{log('native picker via file control',src);let el=txt(/^open file$/i).filter({visible:true}).first();await choose(el,sourceFile)}}
 await sleep(360);await state('native-'+fmt);
 await runSQL(verifySQL);await state('counts-'+fmt,true);
 for(const [table,q] of Object.entries({people:"* FROM people ORDER BY person_id",bookings:"*,note IS NULL AS null_note FROM bookings ORDER BY booking_id",workshops:"* FROM workshops ORDER BY workshop_id",confirmed_roster:"* FROM confirmed_roster ORDER BY workshop_id,person_id"})){await runSQL("SELECT "+q+";");await state(fmt+"-"+table)}
 await runSQL("SELECT * FROM absent_review_probe;");await state("native-error-"+fmt);await schema(fmt);
 if(!mob){let a=p.getByRole('link',{name:/settings/i}).first();if(await a.isVisible())await click(a);else await p.goto(base+"/site/settings.html")}else await p.goto(base+"/site/settings.html");
 await sleep(200);if(!p.url().includes("settings.html"))await p.goto(base+"/site/settings.html");log("settings URL",p.url());await state("settings-"+fmt);await c.close();c=null;
 }
 flush("observed")
}

